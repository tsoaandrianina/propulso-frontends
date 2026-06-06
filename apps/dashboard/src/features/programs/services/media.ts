import api from '@/lib/axios';
import { useEffect, useState } from 'react';

const normalizePath = (value?: string | null) => {
  if (!value) return '';
  return value.replace(/^\/+/, '');
};

export const fetchProgramImage = async (value?: string | null) => {
  const path = normalizePath(value);
  if (!path) return '';
  const response = await api.get('/programs/media', {
    params: { path },
    responseType: 'blob',
  });
  return URL.createObjectURL(response.data);
};

export const useProgramImage = (value?: string | null) => {
  const [src, setSrc] = useState('');

  useEffect(() => {
    let active = true;
    let currentUrl = '';

    fetchProgramImage(value)
      .then((url) => {
        if (!active) return;
        currentUrl = url;
        setSrc(url);
      })
      .catch(() => {
        if (!active) return;
        setSrc('');
      });

    return () => {
      active = false;
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [value]);

  return src;
};

export const useProgramImages = (values?: Array<string | null | undefined>) => {
  const [sources, setSources] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    let currentUrls: string[] = [];

    if (!values || values.length === 0) {
      setSources([]);
      return () => {
        active = false;
      };
    }

    Promise.all(values.map((value) => fetchProgramImage(value)))
      .then((urls) => {
        if (!active) return;
        currentUrls = urls.filter(Boolean);
        setSources(currentUrls);
      })
      .catch(() => {
        if (!active) return;
        setSources([]);
      });

    return () => {
      active = false;
      currentUrls.forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, [values]);

  return sources;
};