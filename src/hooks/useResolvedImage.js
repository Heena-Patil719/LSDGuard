import { useEffect, useState } from "react";

export function useResolvedImage(source) {
  const [resolvedSource, setResolvedSource] = useState(source || "");

  useEffect(() => {
    if (!source) {
      setResolvedSource("");
      return;
    }

    if (source.startsWith("blob:") || source.startsWith("data:")) {
      setResolvedSource(source);
      return;
    }

    let active = true;
    let objectUrl = "";

    fetch(source)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Image fetch failed");
        }
        return response.blob();
      })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setResolvedSource(objectUrl);
      })
      .catch(() => {
        if (active) {
          setResolvedSource(source);
        }
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [source]);

  return resolvedSource;
}
