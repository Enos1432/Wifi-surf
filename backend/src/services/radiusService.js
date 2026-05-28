// src/services/radiusService.js
const axios = require('axios');
const querystring = require('querystring');
const logger = require('../utils/logger');

class RadiusService {
  constructor() {
    this.mikhmonUrl = process.env.MIKHMON_URL;
    this.mikhmonUser = process.env.MIKHMON_USERNAME;
    this.mikhmonPass = process.env.MIKHMON_PASSWORD;
    this.mikhmonSessname = process.env.MIKHMON_SESSNAME || '?admin';
    this.mikhmonProfile = process.env.MIKHMON_DEFAULT_PROFILE || '';
    this.mikhmonServer = process.env.MIKHMON_HOTSPOT_SERVER || '';
    this.mikhmonCookie = null;
  }

  _isMikhmonMode() {
    return Boolean(this.mikhmonUrl && this.mikhmonUser && this.mikhmonPass);
  }

  _formatCookieHeader() {
    return this.mikhmonCookie ? { Cookie: this.mikhmonCookie } : {};
  }

  _mergeSetCookie(setCookie) {
    if (!setCookie) {
      return;
    }

    const cookieStore = {};
    if (this.mikhmonCookie) {
      this.mikhmonCookie.split(';').forEach((cookie) => {
        const [name, ...value] = cookie.trim().split('=');
        if (name && value.length) {
          cookieStore[name] = value.join('=');
        }
      });
    }

    const headers = Array.isArray(setCookie) ? setCookie : [setCookie];
    headers.forEach((header) => {
      const [pair] = header.split(';');
      const [name, ...value] = pair.trim().split('=');
      if (name && value.length) {
        cookieStore[name] = value.join('=');
      }
    });

    const cookieString = Object.entries(cookieStore)
      .map(([name, value]) => `${name}=${value}`)
      .join('; ');

    if (cookieString) {
      this.mikhmonCookie = cookieString;
    }
  }

  _decodeMikhmonData(encoded) {
    if (typeof encoded !== 'string') {
      return encoded;
    }

    const decoded = Array.from(encoded)
      .map((char) => String.fromCharCode(char.charCodeAt(0) ^ 25))
      .join('');

    return JSON.parse(decoded);
  }

  async _mikhmonRequest(config) {
    const response = await axios({
      ...config,
      headers: {
        ...(config.headers || {}),
        ...this._formatCookieHeader()
      },
      maxRedirects: 0,
      validateStatus: (status) => status < 500
    });

    this._mergeSetCookie(response.headers['set-cookie']);
    return response;
  }

  async _loginToMikhmon() {
    if (!this._isMikhmonMode()) {
      throw new Error('MikhMon credentials are not configured');
    }

    const loginUrl = `${this.mikhmonUrl}/?admin/login`;
    const form = querystring.stringify({
      user: this.mikhmonUser,
      pass: this.mikhmonPass,
      login: 'Login'
    });

    const response = await this._mikhmonRequest({
      method: 'post',
      url: loginUrl,
      data: form,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const body = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
    if (!body.includes('window.location')) {
      logger.error('MikhMon login failed, response body did not contain a redirect');
      throw new Error('Failed to authenticate with MikhMon');
    }

    return true;
  }

  async _ensureMikhmonSession() {
    if (!this._isMikhmonMode()) {
      return;
    }

    if (!this.mikhmonCookie) {
      await this._loginToMikhmon();
      return;
    }

    try {
      const checkUrl = `${this.mikhmonUrl}/?admin/get_hotspot_active`;
      const response = await this._mikhmonRequest({ method: 'get', url: checkUrl });
      if (typeof response.data === 'string' && response.data.includes('<form') && response.data.includes('name="user"')) {
        await this._loginToMikhmon();
      }
    } catch (error) {
      logger.warn('MikhMon session validation failed, re-authenticating', error);
      await this._loginToMikhmon();
    }
  }

  async _getMikhmonUser(username) {
    await this._ensureMikhmonSession();

    const url = `${this.mikhmonUrl}/?admin/user&name=${encodeURIComponent(username)}`;
    const response = await this._mikhmonRequest({ method: 'get', url });

    try {
      const payload = this._decodeMikhmonData(response.data);
      return Array.isArray(payload) && payload.length > 0 ? payload[0] : null;
    } catch (error) {
      logger.error('Error decoding MikhMon get_user response:', error);
      throw new Error('Failed to decode user data from MikhMon');
    }
  }

  async _postToMikhmon(path, body) {
    await this._ensureMikhmonSession();

    const url = `${this.mikhmonUrl}${path}`;
    const response = await this._mikhmonRequest({
      method: 'post',
      url,
      data: querystring.stringify(body),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    return response.data;
  }

  async addUser(username, hours) {
    if (this._isMikhmonMode()) {
      try {
        const timelimit = Number(hours) > 0 ? `${hours}h` : '0';
        const payload = {
          sessname: this.mikhmonSessname,
          server: this.mikhmonServer,
          name: username,
          password: username,
          profile: this.mikhmonProfile,
          macaddr: '',
          timelimit,
          datalimit: '0',
          comment: 'wifi-surf'
        };

        const data = await this._postToMikhmon('/post/post_add_user.php', payload);
        logger.info(`MikhMon user added: ${username}`);
        return data;
      } catch (error) {
        logger.error('MikhMon add user error:', error);
        throw new Error('Failed to add user through MikhMon');
      }
    }

    try {
      const response = await axios.post(`${process.env.RADIUS_SERVER_URL}/add-user`, {
        username,
        password: username,
        hours,
        secret: process.env.RADIUS_SECRET
      });

      logger.info(`RADIUS user added: ${username}`);
      return response.data;
    } catch (error) {
      logger.error('RADIUS add user error:', error);
      throw new Error('Failed to add user to RADIUS server');
    }
  }

  async removeUser(username) {
    if (this._isMikhmonMode()) {
      try {
        const user = await this._getMikhmonUser(username);
        if (!user || !user['.id']) {
          logger.warn(`MikhMon user not found for removal: ${username}`);
          return { message: 'user not found' };
        }

        const data = await this._postToMikhmon('/post/post_hotspot_remove.php', {
          sessname: this.mikhmonSessname,
          where: 'user_',
          id: user['.id']
        });

        logger.info(`MikhMon user removed: ${username}`);
        return data;
      } catch (error) {
        logger.error('MikhMon remove user error:', error);
        throw new Error('Failed to remove user through MikhMon');
      }
    }

    try {
      const response = await axios.post(`${process.env.RADIUS_SERVER_URL}/remove-user`, {
        username,
        secret: process.env.RADIUS_SECRET
      });

      logger.info(`RADIUS user removed: ${username}`);
      return response.data;
    } catch (error) {
      logger.error('RADIUS remove user error:', error);
      throw new Error('Failed to remove user from RADIUS server');
    }
  }

  async getActiveUsers() {
    if (this._isMikhmonMode()) {
      try {
        await this._ensureMikhmonSession();
        const url = `${this.mikhmonUrl}/?admin/get_hotspot_active`;
        const response = await this._mikhmonRequest({ method: 'get', url });
        return this._decodeMikhmonData(response.data);
      } catch (error) {
        logger.error('MikhMon get active users error:', error);
        throw new Error('Failed to get active users from MikhMon');
      }
    }

    try {
      const response = await axios.get(`${process.env.RADIUS_SERVER_URL}/active-users`, {
        params: { secret: process.env.RADIUS_SECRET }
      });

      return response.data;
    } catch (error) {
      logger.error('RADIUS get active users error:', error);
      throw new Error('Failed to get active users from RADIUS server');
    }
  }
}

module.exports = new RadiusService();
