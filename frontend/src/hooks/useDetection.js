import { useState, useRef } from 'react';

export default function useDetection() {
  const [advice, setAdvice] = useState(null);

  const lastItemRef = useRef(null);

  const updateDetection = (data) => {
    if (!data?.item) return;

    // Ignore duplicate same object
    if (
      lastItemRef.current === data.item &&
      !data.response
    ) {
      return;
    }

    lastItemRef.current = data.item;

    setAdvice(data);
  };

  return {
    advice,
    updateDetection,
  };
}