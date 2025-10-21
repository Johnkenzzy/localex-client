// src/features/requests/pages/RequestCreatePage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import RequestForm from "../components/RequestForm";
import useRequestForm from "../hooks/useRequestForm";

export default function RequestCreatePage() {
  const navigate = useNavigate();
  const { create, loading, error: hookError, formError } = useRequestForm();

  const handleCreate = async (values) => {
    try {
      await create(values);
      // show quick success then navigate to list
      // keep same behavior as your auth forms (slight delay)
      setTimeout(() => navigate("/requests", { replace: true }), 700);
    } catch {
      // create throws on validation; top-level error will be shown via hookError/formError
    }
  };

  return (
    <div className="p-4">
      <div className="card max-w-3xl mx-auto">
        <RequestForm
          initialValues={{}}
          onSubmit={handleCreate}
          submitLabel="Create Request"
          submitting={loading}
          serverError={hookError || formError}
          showStatus={false}
        />
      </div>
    </div>
  );
}
