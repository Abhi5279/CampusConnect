import React from 'react';
import HybridCreateRequestForm from '../../components/requests/HybridCreateRequestForm';

const CreateRequestPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#6D1A36]">
          Create Campus Assistance Request
        </h1>
        <p className="text-xs text-[#6B6470]">
          Use AI free-text parsing or fill out the structured form manually.
        </p>
      </div>

      <HybridCreateRequestForm />
    </div>
  );
};

export default CreateRequestPage;
