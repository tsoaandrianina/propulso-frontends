import api from '@/lib/axios';
import type {
  LeadForm,
  LeadColumnTotalsResponse,
  LeadResponse,
  TypologyResponse,
} from '../schemas';

export interface LeadsResponse {
  data: LeadResponse[];
  total: number;
  page: number;
  size: number;
}

export interface MailboxIntegrationStatus {
  linked: boolean;
  email?: string | null;
  provider?: string | null;
}

export interface MailboxIntegrationConnectPayload {
  email: string;
  provider: string;
  imapHost?: string;
  imapPort?: number;
  smtpHost?: string;
  smtpPort?: number;
  imapUsername?: string;
  smtpUsername?: string;
  password?: string;
  useTls?: boolean;
}

/** Réponse de POST /email-integration/test-imap */
export interface MailboxImapTestResult {
  ok: boolean;
  message?: string | null;
}

export type LeadEmailVisibility = 'all' | 'read' | 'unread';

export interface LeadEmailMessageResponse {
  id: number;
  leadId: number;
  direction: 'INBOUND' | 'OUTBOUND';
  /** Lu dans le CRM (messages entrants non ouverts = false) */
  read: boolean;
  subject: string;
  /** Texte pour recherche / aperçu */
  bodyText: string;
  /** HTML sanitisé (iframe srcdoc) */
  bodyHtml: string;
  fromAddress: string;
  toAddress: string;
  cc: string[];
  bcc: string[];
  attachments: Array<{
    id: number;
    originalFileName: string;
    contentType: string;
    fileSize: number;
    downloadUrl: string;
  }>;
  sentAt: string;
  createdAt: string;
}

export interface LeadEmailSendPayload {
  subject: string;
  body: string;
  toEmail?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: File[];
}

export const fetchLeads = async (
  page: number,
  size: number,
  pipelineStage?: string | null,
  filters?: {
    source?: string | null;
    urgentOnly?: boolean;
    myLeadsOnly?: boolean;
  },
): Promise<LeadsResponse> => {
  const response = await api.get<LeadsResponse>('/leads', {
    params: {
      page,
      size,
      pipelineStage: pipelineStage || undefined,
      source: filters?.source || undefined,
      urgentOnly: filters?.urgentOnly || undefined,
      myLeadsOnly: filters?.myLeadsOnly || undefined,
    },
  });

  return response.data;
};

export const fetchLeadById = async (leadId: number): Promise<LeadResponse> => {
  const response = await api.get<LeadResponse>(`/leads/${leadId}`);
  return response.data;
};

export const fetchLeadColumnTotals = async (): Promise<LeadColumnTotalsResponse[]> => {
  const response = await api.get<LeadColumnTotalsResponse[]>('/leads/columns/totals');
  return response.data;
};

export interface DetectProviderResponse {
  provider: string;
}

export const detectEmailProvider = async (domain: string): Promise<DetectProviderResponse> => {
  const response = await api.get<DetectProviderResponse>('/email-integration/detect-provider', {
    params: { domain },
  });
  return response.data;
};

export const fetchMailboxIntegrationStatus = async (): Promise<MailboxIntegrationStatus> => {
  const response = await api.get<MailboxIntegrationStatus>('/email-integration/status');
  return response.data;
};

export const connectMailboxIntegration = async (
  payload: MailboxIntegrationConnectPayload,
): Promise<MailboxIntegrationStatus> => {
  const response = await api.post<MailboxIntegrationStatus>('/email-integration/connect', payload);
  return response.data;
};

export const testMailboxImapConnection = async (
  payload: MailboxIntegrationConnectPayload,
): Promise<MailboxImapTestResult> => {
  const response = await api.post<MailboxImapTestResult>('/email-integration/test-imap', payload);
  return response.data;
};

export const fetchLeadEmails = async (
  leadId: number,
  visibility: LeadEmailVisibility = 'all',
): Promise<LeadEmailMessageResponse[]> => {
  const response = await api.get<LeadEmailMessageResponse[]>(`/leads/${leadId}/emails`, {
    params: visibility === 'all' ? undefined : { visibility },
  });
  return response.data;
};

export const patchLeadEmailRead = async (
  leadId: number,
  messageId: number,
  read: boolean,
): Promise<LeadEmailMessageResponse> => {
  const response = await api.patch<LeadEmailMessageResponse>(
    `/leads/${leadId}/emails/${messageId}`,
    { read },
  );
  return response.data;
};

export const sendLeadEmail = async (
  leadId: number,
  payload: LeadEmailSendPayload,
): Promise<LeadEmailMessageResponse> => {
  const formData = new FormData();
  formData.append('subject', payload.subject);
  formData.append('body', payload.body);
  if (payload.toEmail) {
    formData.append('toEmail', payload.toEmail);
  }
  if (payload.cc && payload.cc.length) {
    formData.append('cc', payload.cc.join(','));
  }
  if (payload.bcc && payload.bcc.length) {
    formData.append('bcc', payload.bcc.join(','));
  }
  if (payload.attachments && payload.attachments.length) {
    payload.attachments.forEach((file) => {
      formData.append('attachments', file);
    });
  }
  const response = await api.post<LeadEmailMessageResponse>(`/leads/${leadId}/emails`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const fetchTypologies = async (): Promise<TypologyResponse[]> => {
  const response = await api.get<TypologyResponse[]>('/typologies');
  return response.data;
};

export interface MoveLeadRequest {
  pipelineStage: string;
  position: number;
  lossReason?: string;
  lossComment?: string;
}

export const moveLead = async (
  leadId: string,
  payload: MoveLeadRequest,
): Promise<void> => {
  await api.patch(`/leads/${leadId}/move`, payload);
};

export async function createLeadRequest(payload: LeadForm) {
  const { customerMode: _, ...requestPayload } = payload;

  const response = await api.post('/leads', requestPayload);
  return response.data;
}

export interface LeadTaskCreatePayload {
  title: string;
  taskType: string;
  scheduledDate: string;
  reminderDate?: string | null;
  priority?: string | null;
  assignedUserIds?: number[];
  content?: string | null;
}

export interface LeadTaskResponse {
  id: number;
  leadId: number;
  title: string;
  taskType: string;
  scheduledDate: string;
  reminderDate?: string | null;
  priority?: string | null;
  assignedUsers: Array<{
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
    role: string;
  }>;
  noteId?: number | null;
  content?: string | null;
  createdBy: {
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
    role: string;
  } | null;
  updatedBy: {
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
    role: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export async function createLeadTask(
  leadId: number,
  payload: LeadTaskCreatePayload,
): Promise<LeadTaskResponse> {
  const response = await api.post<LeadTaskResponse>(`/leads/${leadId}/tasks`, payload);
  return response.data;
}

export interface LeadNoteCreatePayload {
  content: string;
  createTask?: boolean;
  taskTitle?: string;
  taskType?: string;
  scheduledDate?: string;
}

export interface LeadNoteResponse {
  id: number;
  leadId: number;
  content: string;
}

export async function createLeadNote(
  leadId: number,
  payload: LeadNoteCreatePayload,
): Promise<LeadNoteResponse> {
  const response = await api.post<LeadNoteResponse>(`/leads/${leadId}/notes`, payload);
  return response.data;
}

export interface LeadSmartImportRequest {
  text: string;
}

export interface LeadSmartImportResponse {
  customerFirstName?: string | null;
  customerLastName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  pipelineStage?: string | null;
  status?: string | null;
  buyerType?: string | null;
  source?: string | null;
  unitsCount?: number | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  offerAmount?: number | null;
  typologies?: string[] | null;
}

export async function smartImportLead(payload: LeadSmartImportRequest) {
  const response = await api.post<LeadSmartImportResponse>('/leads/ai/import', payload);
  return response.data;
}

export async function createLead(data: FormData) {
  const response = await api.post('/contacts', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function updateLead(id: number, data: FormData) {
  const response = await api.put(`/contacts/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function deleteLead(id: number) {
  await api.delete(`/leads/${id}`);
}

export interface LeadVoiceSessionResponse {
  accessToken: string;
  sessionId: string;
  callLogId: number;
  toNumberMasked: string;
}

export interface LeadVoiceCallResponse {
  id: number;
  status: string;
  durationSeconds: number | null;
  customerPhone: string;
  providerCallSid: string | null;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
}

export async function startLeadVoiceSession(leadId: number) {
  const response = await api.post<LeadVoiceSessionResponse>(`/leads/${leadId}/voice/session`);
  return response.data;
}

export async function listLeadVoiceCalls(leadId: number) {
  const response = await api.get<LeadVoiceCallResponse[]>(`/leads/${leadId}/voice/calls`);
  return response.data;
}

// Voice provider configuration

export type VoiceProviderType = 'INTERNAL' | 'TWILIO' | 'SIGNALWIRE';

export interface VoiceProviderConfigResponse {
  providerType: VoiceProviderType;
  callerIdNumber: string | null;
  twilioAccountSid: string | null;
  twilioApiKeySid: string | null;
  twilioApiKeySecret: string | null;
  twilioTwimlAppSid: string | null;
  twilioAuthToken: string | null;
  swProjectId: string | null;
  swApiKey: string | null;
  swApiSecret: string | null;
  swSpaceUrl: string | null;
}

export interface SaveVoiceProviderConfigRequest {
  providerType: VoiceProviderType;
  callerIdNumber?: string | null;
  twilioAccountSid?: string | null;
  twilioApiKeySid?: string | null;
  twilioApiKeySecret?: string | null;
  twilioTwimlAppSid?: string | null;
  twilioAuthToken?: string | null;
  swProjectId?: string | null;
  swApiKey?: string | null;
  swApiSecret?: string | null;
  swSpaceUrl?: string | null;
}

export async function getVoiceProviderConfig() {
  const response = await api.get<VoiceProviderConfigResponse>('/voice/provider-config');
  return response.data;
}

export async function saveVoiceProviderConfig(payload: SaveVoiceProviderConfigRequest) {
  const response = await api.put<VoiceProviderConfigResponse>('/voice/provider-config', payload);
  return response.data;
}

export interface LeadCustomerPatchPayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}

export interface LeadActivityPatchPayload {
  activityType?: string;
  visitType?: string;
  activityStatus?: string;
  scheduledDate?: string;
  doneDate?: string;
  cancelledDate?: string;
  notes?: string;
}

export interface LeadOfferPatchPayload {
  status?: string;
  expiredAt?: string;
  signedAt?: string;
  depositedAt?: string;
  depositAmount?: number;
  cancelledAt?: string;
  doneAt?: string;
  notes?: string;
  apartmentIds?: number[];
}

export interface LeadFinancingStatusPatchPayload {
  documentsReceived?: boolean;
  bankApproved?: boolean;
  notes?: string;
  monthlyIncome?: number;
  monthlyExpenses?: number;
  personalContribution?: number;
  contractType?: string;
}

export interface LeadDetailsPatchPayload {
  pipelineStage?: string;
  status?: string;
  buyerType?: string;
  source?: string;
  unitsCount?: number;
  budgetMin?: number;
  budgetMax?: number;
  offerAmount?: number;
  typologies?: string[];
}

export interface LeadArchivePatchPayload {
  archived: boolean;
}

export const patchLeadCustomer = async (
  leadId: number,
  payload: LeadCustomerPatchPayload,
): Promise<LeadResponse> => {
  const response = await api.patch<LeadResponse>(`/leads/${leadId}/customer`, payload);
  return response.data;
};

export const patchLeadActivity = async (
  leadId: number,
  payload: LeadActivityPatchPayload,
): Promise<LeadResponse> => {
  const response = await api.patch<LeadResponse>(`/leads/${leadId}/activity`, payload);
  return response.data;
};

export const patchLeadOffer = async (
  leadId: number,
  payload: LeadOfferPatchPayload,
): Promise<LeadResponse> => {
  const response = await api.patch<LeadResponse>(`/leads/${leadId}/offer`, payload);
  return response.data;
};

export const patchLeadFinancingStatus = async (
  leadId: number,
  payload: LeadFinancingStatusPatchPayload,
): Promise<LeadResponse> => {
  const response = await api.patch<LeadResponse>(`/leads/${leadId}/financing-status`, payload);
  return response.data;
};

export interface OfferLinkResponse {
  id: number;
  token: string;
  viewCount: number;
  lastViewedAt: string | null;
  createdAt: string;
}

export const generateOfferLink = async (
  leadId: number,
): Promise<OfferLinkResponse> => {
  const response = await api.post<OfferLinkResponse>(`/leads/${leadId}/offer/link`);
  return response.data;
};

export const patchLeadDetails = async (
  leadId: number,
  payload: LeadDetailsPatchPayload,
): Promise<LeadResponse> => {
  const response = await api.patch<LeadResponse>(`/leads/${leadId}`, payload);
  return response.data;
};

export const patchLeadArchive = async (
  leadId: number,
  payload: LeadArchivePatchPayload,
): Promise<LeadResponse> => {
  const response = await api.patch<LeadResponse>(`/leads/${leadId}/archive`, payload);
  return response.data;
};
