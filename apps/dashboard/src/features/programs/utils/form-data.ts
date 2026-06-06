import { format } from 'date-fns';

type ProgramFormDataInput = {
  name: string;
  slug: string;
  description?: string | null;
  panorama?: string | null;
  city?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  delivery?: Date | string | null;
  status?: string | null;
  constructionPhase?: string | null;
  coverImage?: File | string | null;
  video?: File | string | null;
  brochure?: File | string | null;
};

const appendIfDefined = (formData: FormData, key: string, value?: string | null) => {
  if (value !== null && value !== undefined && value !== '') {
    formData.append(key, value);
  }
};

export const buildProgramFormData = (input: ProgramFormDataInput): FormData => {
  const formData = new FormData();

  formData.append('name', input.name);
  formData.append('slug', input.slug);
  appendIfDefined(formData, 'description', input.description);
  appendIfDefined(formData, 'panorama', input.panorama);
  appendIfDefined(formData, 'city', input.city);
  appendIfDefined(formData, 'country', input.country);

  if (input.latitude !== null && input.latitude !== undefined) {
    formData.append('latitude', input.latitude.toString());
  }

  if (input.longitude !== null && input.longitude !== undefined) {
    formData.append('longitude', input.longitude.toString());
  }

  if (input.delivery) {
    const value =
      input.delivery instanceof Date ? format(input.delivery, 'yyyy-MM-dd') : input.delivery;
    appendIfDefined(formData, 'delivery', value);
  }

  appendIfDefined(formData, 'status', input.status);
  appendIfDefined(formData, 'constructionPhase', input.constructionPhase);

  if (input.coverImage instanceof File) {
    formData.append('coverImage', input.coverImage);
  }

  if (input.video instanceof File) {
    formData.append('video', input.video);
  }

  if (input.brochure instanceof File) {
    formData.append('brochure', input.brochure);
  }

  return formData;
};
