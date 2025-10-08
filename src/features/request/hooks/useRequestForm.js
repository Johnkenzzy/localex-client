// src/features/requests/hooks/useRequestForm.js
import { useState } from "react";
import useRequests from "./useRequests";

/**
 * useRequestForm
 * - small helper hook to wire form state to create/update operations
 * - validates minimal client-side rules (title length + description len + location presence)
 *
 * Usage:
 * const { create, update, loading, error } = useRequestForm();
 * await create(formValues) // formValues can have location as { lat, lng } or GeoJSON
 */

export default function useRequestForm() {
  const { createRequest, updateRequest, loading, error } = useRequests();
  const [formError, setFormError] = useState(null);

  const validate = (values) => {
    if (!values.title || String(values.title).trim().length < 3) {
      return "Title is required and must be at least 3 characters.";
    }
    if (!values.description || String(values.description).trim().length < 10) {
      return "Description is required and must be at least 10 characters.";
    }
    if (!values.location) {
      return "Location (lat & lng) is required.";
    }
    return null;
  };

  const create = async (values) => {
    setFormError(null);
    const v = validate(values);
    if (v) {
      setFormError(v);
      throw new Error(v);
    }
    return createRequest(values);
  };

  const update = async (id, values) => {
    setFormError(null);
    // update can be partial, but if user passes title/description ensure lengths are ok
    if (values.title && String(values.title).trim().length < 3) {
      const msg = "Title must be at least 3 characters.";
      setFormError(msg);
      throw new Error(msg);
    }
    if (values.description && String(values.description).trim().length < 10) {
      const msg = "Description must be at least 10 characters.";
      setFormError(msg);
      throw new Error(msg);
    }
    return updateRequest(id, values);
  };

  return {
    create,
    update,
    loading,
    error,
    formError,
    setFormError,
  };
}
