export enum UserRole {
  ADMIN = 'admin',
  EMPLOYEE = 'employee',
}

export enum DeliveryStatus {
  PENDING = 'In attesa di approvazione',
  APPROVED = 'Approvato',
}

export enum UserPermission {
  DELIVER_PPE = 'Consegna DPI',
  DELIVER_EQUIPMENT = 'Consegna Attrezzatura',
  UPLOAD_DOCS = 'Carica Documenti',
  MANAGE_PERSONNEL = 'Gestisci Personale',
  VIEW_COMPANY_CALENDAR = 'Visualizza Calendario Aziendale',
  REQUEST_MEETINGS = 'Richiedi Riunioni',
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  language?: 'it' | 'en';
  role: UserRole;
  jobTitle: string;
  department: string;
  gender: 'male' | 'female';
  profilePictureUrl: string;
  permissions: UserPermission[];
  sizes?: { [key: string]: string }; // e.g., { "Scarpe": "43", "T-shirt": "L" }
}

export enum ItemType {
  PPE = 'DPI',
  EQUIPMENT = 'Attrezzatura',
}

export enum ItemCategory {
  CLOTHING = 'Indumenti',
  GLOVES = 'Guanti',
  SHOES = 'Scarpe',
  TOOLS = 'Attrezzi',
  ELECTRONICS = 'Elettronica',
  OTHER = 'Altro',
}

export interface InventoryItem {
  id: string;
  name: string;
  supplier: string;
  additionalDescription?: string;
  quantitiesBySize?: Record<string, number>; // e.g., { 'S': 10, 'M': 20, 'L': 5 }
  quantity: number; // Total quantity
  category: ItemCategory;
  type: ItemType;
  specs?: Record<string, string>;
  lowStockThreshold: number;
  isStockable: boolean; // true if quantity is tracked, false for direct delivery items
}

export interface DeliveredItem {
  deliveryId: string;
  itemId: string;
  employeeId: string;
  date: Date;
  quantity: number;
  status: DeliveryStatus;
  size?: string; // e.g., 'M'
  issue?: {
    reason: string;
    description: string;
  };
}

export enum LeaveType {
  HOLIDAY = 'Ferie',
  PERMIT = 'Permesso',
  SICKNESS = 'Malattia',
}

export enum LeaveStatus {
  PENDING = 'In attesa',
  APPROVED = 'Approvato',
  REJECTED = 'Rifiutato',
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: LeaveType;
  startDate: Date;
  endDate: Date;
  reason?: string;
  status: LeaveStatus;
  certificateUrl?: string;
}

export interface AppDocument {
  id: string;
  name: string;
  description: string;
  fileUrl: string;
  uploadDate: Date;
  // assignments maps employeeId to a boolean indicating if receipt is confirmed
  assignments: { [employeeId: string]: boolean };
}

export enum MeetingStatus {
  PENDING = 'In attesa',
  CONFIRMED = 'Confermato',
  DECLINED = 'Rifiutato',
}

export interface Meeting {
  id:string;
  title: string;
  participantIds: string[];
  startDate: Date;
  endDate: Date;
  description?: string;
  requesterId: string;
  responses: { [participantId: string]: MeetingStatus };
}

export interface ScheduledClosure {
  id: string;
  title: string;
  startDate: Date;
  endDate: Date;
  description?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  timestamp: Date;
  text?: string;
  file?: {
    name: string;
    type: string; // e.g., 'image/png', 'application/pdf'
    url: string; // a data URL for simplicity
  };
}

export interface ChatConversation {
  id: string;
  participantIds: string[];
  isGroup: boolean;
  name?: string; // For group chats
}


export interface CompanyConfig {
    name: string;
    logoUrl: string;
    language: 'it' | 'en';
}

export enum NoticeType {
  // Admin Notices
  ADMIN_LEAVE_REQUEST = 'ADMIN_LEAVE_REQUEST',
  ADMIN_DELIVERY_CONFIRMED = 'ADMIN_DELIVERY_CONFIRMED',
  ADMIN_DELIVERY_ISSUE_REPORTED = 'ADMIN_DELIVERY_ISSUE_REPORTED',

  // Employee Notices
  EMPLOYEE_DELIVERY_PENDING = 'EMPLOYEE_DELIVERY_PENDING',
  EMPLOYEE_LEAVE_APPROVED = 'EMPLOYEE_LEAVE_APPROVED',
  EMPLOYEE_LEAVE_REJECTED = 'EMPLOYEE_LEAVE_REJECTED',
  EMPLOYEE_MEETING_REQUEST = 'EMPLOYEE_MEETING_REQUEST',
  EMPLOYEE_DOCUMENT_ASSIGNED = 'EMPLOYEE_DOCUMENT_ASSIGNED',
  EMPLOYEE_COLLEAGUE_SICK = 'EMPLOYEE_COLLEAGUE_SICK',
  EMPLOYEE_COLLEAGUE_LEAVE_APPROVED = 'EMPLOYEE_COLLEAGUE_LEAVE_APPROVED',
}

export interface Notice {
  id: string;
  recipientId: 'admin' | string; // 'admin' for admin, user ID for employee
  type: NoticeType;
  messageKey: string; // e.g., 'notice.delivery'
  messagePayload: Record<string, string | number>;
  timestamp: Date;
  isRead: boolean;
  relatedData?: {
    deliveryId?: string;
    meetingId?: string;
    docId?: string;
    leaveId?: string;
  };
}


export enum PpeLimitPeriod {
  WEEKLY = 'settimanale',
  MONTHLY = 'mensile',
  ANNUAL = 'annuale',
}

export interface ManagedPpe {
  id: string;
  name: string;
  supplier?: string;
  limit: number;
  period: PpeLimitPeriod;
}

export type Page = 'dashboard' | 'personnel' | 'inventoryDPI' | 'inventoryAttrezzatura' | 'documents' | 'requests' | 'settings' | 'personalInfo' | 'myDPI' | 'myAttrezzatura';