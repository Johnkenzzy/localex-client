// src/features/requests/pages/RequestEditPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import RequestForm from "../components/RequestForm";
import useRequestForm from "../hooks/useRequestForm";
import useRequests from "../hooks/useRequests";

export default function RequestEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getRequest } = useRequests();
  const { update, loading, error: hookError, formError } = useRequestForm();
  const [initial, setInitial] = useState(null);
  const [loadingInitial, setLoadingInitial] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingInitial(true);
      try {
        const data = await getRequest(id);
        // getRequest returns the request object (res.data or res)
        // Ensure the shape matches RequestForm initialValues expectations:
        const request = data;
        if (mounted) {
          setInitial(request);
        }
      } catch (err) {
        // Could show notification or redirect if not found
        console.error("Failed to load request:", err);
      } finally {
        if (mounted) setLoadingInitial(false);
      }
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleUpdate = async (values) => {
    try {
      await update(id, values);
      setTimeout(() => navigate("/requests", { replace: true }), 700);
    } catch {
      // 
    }
  };

  if (loadingInitial) {
    return (
      <div className="flex items-center justify-center p-8 text-muted">
        Loading request...
      </div>
    );
  }

  if (!initial) {
    return (
      <div className="p-4 text-error-text">
        Could not load the request. It may not exist or you don't have access.
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="card max-w-3xl mx-auto">
        <RequestForm
          initialValues={initial}
          onSubmit={handleUpdate}
          submitLabel="Save Changes"
          formHeader="Edit Request"
          submitting={loading}
          serverError={hookError || formError}
          showStatus={true}
        />
      </div>
    </div>
  );
}
