// src/pages/PurchaseToken.js
import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import axios from '../services/axios';
import toast from 'react-hot-toast';
import { useQuery, useMutation } from 'react-query';
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY);

const TokenPlans = () => {
  // const { user } = useAuth(); // not currently used
  const [selectedToken, setSelectedToken] = useState(null);
  const [clientSecret, setClientSecret] = useState('');
  const { data: availableTokens, isLoading } = useQuery(
    'availableTokens',
    () => axios.get('/tokens/available').then(res => res.data.tokens)
  );

  const createPaymentMutation = useMutation(
    (tokenId) => axios.post('/payment/create-payment-intent', { tokenId }),
    {
      onSuccess: (data) => {
        setClientSecret(data.data.clientSecret);
      },
      onError: () => {
        toast.error('Failed to initialize payment');
      }
    }
  );

  // allow all visitors to see plans


  const handleSelectToken = (token) => {
    setSelectedToken(token);
    createPaymentMutation.mutate(token.id);
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading plans...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 text-center mb-8">
        Purchase WiFi Access
      </h1>
      
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {availableTokens?.map((token) => (
          <div
            key={token.id}
            className={`relative rounded-lg border p-6 cursor-pointer transition-all
              ${selectedToken?.id === token.id 
                ? 'border-indigo-500 ring-2 ring-indigo-500' 
                : 'border-gray-300 hover:border-indigo-300'}`}
            onClick={() => handleSelectToken(token)}
          >
            <h3 className="text-lg font-medium text-gray-900">
              {token.duration} Hours
            </h3>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              ${token.price}
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Valid for {token.duration} hours of internet access
            </p>
          </div>
        ))}
      </div>

      {clientSecret && (
        <div className="mt-12 max-w-md mx-auto">
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <PaymentForm />
          </Elements>
        </div>
      )}
    </div>
  );
};

const PaymentForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/purchase/success`,
      },
    });

    if (error) {
      toast.error(error.message);
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
      >
        {processing ? 'Processing...' : 'Pay Now'}
      </button>
    </form>
  );
};

export default TokenPlans;