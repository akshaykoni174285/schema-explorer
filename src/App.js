import { useState } from "react";

const C = {
  core: { bg: "#0c1929", card: "#0f2440", border: "#1e4976", accent: "#3b82f6", text: "#93c5fd", glow: "rgba(59,130,246,0.15)" },
  tenant: { bg: "#0c1f15", card: "#0f2e1e", border: "#1a5c35", accent: "#22c55e", text: "#86efac", glow: "rgba(34,197,94,0.15)" },
  money: { bg: "#1f0c0c", card: "#2e0f0f", border: "#5c1a1a", accent: "#ef4444", text: "#fca5a5", glow: "rgba(239,68,68,0.15)" },
  user: { bg: "#0c1f1f", card: "#0f2e2e", border: "#1a5c5c", accent: "#14b8a6", text: "#5eead4", glow: "rgba(20,184,166,0.15)" },
  ops: { bg: "#1f170c", card: "#2e200f", border: "#5c3d1a", accent: "#f59e0b", text: "#fcd34d", glow: "rgba(245,158,11,0.15)" },
  sys: { bg: "#170c1f", card: "#200f2e", border: "#3d1a5c", accent: "#a855f7", text: "#d8b4fe", glow: "rgba(168,85,247,0.15)" },
};

const schema = {
  Account: {
    group: "core", icon: "🏢", desc: "The central entity. Every organization/landlord gets one Account. Everything flows from here.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "status", t: "enum", d: "active, suspended, etc." },
      { n: "planId", t: "FK→Plan", d: "Current subscription plan" },
      { n: "accountName", t: "str", d: "Organization/business name" },
      { n: "accountEmail", t: "str", d: "Primary contact email" },
      { n: "accountPhone", t: "str", d: "Primary contact phone" },
      { n: "totalProperties", t: "int", d: "Count of properties owned" },
      { n: "totalVacantProperties", t: "int", d: "Properties with vacancies" },
      { n: "totalRentAmount", t: "num", d: "Expected total rent" },
      { n: "totalTenants", t: "int", d: "Active tenant count" },
    ],
    connects: ["Property", "Tenant", "TenantContract", "RentPayment", "AccountUser", "Subscription", "Notification", "MaintenanceQuery", "OwnerQuery", "Suggestion"],
  },
  Property: {
    group: "core", icon: "🏠", desc: "A physical property (building/apartment complex) managed under an Account.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "accountId", t: "FK→Account", d: "Owner account" },
      { n: "name", t: "str", d: "Property name" },
      { n: "type", t: "enum", d: "apartment, villa, PG, hostel, etc." },
      { n: "location", t: "str", d: "Address/location" },
      { n: "photos", t: "json", d: "Property images" },
      { n: "pgVariant", t: "str", d: "PG sub-type if applicable" },
      { n: "totalFlats", t: "int", d: "Total flats/apartments" },
      { n: "totalShops", t: "int", d: "Commercial units" },
      { n: "totalUnits", t: "int", d: "All unit count" },
      { n: "totalRooms", t: "int", d: "Room count" },
      { n: "ownerName", t: "str", d: "Property owner name" },
      { n: "totalRent", t: "num", d: "Expected rent from this property" },
      { n: "totalRentCollected", t: "num", d: "Actual collected rent" },
      { n: "rentCycle", t: "str", d: "Monthly/quarterly billing" },
      { n: "gracePeriod", t: "int", d: "Days allowed for late payment" },
    ],
    connects: ["Account", "Unit", "StaffAssignment"],
  },
  Unit: {
    group: "core", icon: "🚪", desc: "Individual rentable unit within a Property (flat, room, shop, etc).",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "propertyId", t: "FK→Property", d: "Parent property" },
      { n: "unitNumber", t: "str", d: "e.g., A-101, Room 5" },
      { n: "unitType", t: "enum", d: "flat, room, shop, etc." },
      { n: "size", t: "str", d: "Area/dimensions" },
      { n: "contractType", t: "enum", d: "rent, lease, PG" },
      { n: "rentAmount", t: "num", d: "Monthly rent" },
      { n: "depositAmount", t: "num", d: "Security deposit" },
      { n: "leasePeriodMonths", t: "int", d: "Lease duration" },
      { n: "leaseAmount", t: "num", d: "Total lease amount" },
      { n: "furnishingType", t: "enum", d: "furnished, semi, unfurnished" },
      { n: "flatVariant", t: "str", d: "1BHK, 2BHK, etc." },
      { n: "totalBeds", t: "int", d: "Beds in shared units" },
      { n: "occupiedBeds", t: "int", d: "Currently occupied beds" },
      { n: "unoccupiedBeds", t: "int", d: "Available beds" },
      { n: "propertyName", t: "str", d: "Denormalized for quick access" },
    ],
    connects: ["Property", "Bed", "TenantContract", "RentPayment", "MaintenanceQuery"],
  },
  Bed: {
    group: "core", icon: "🛏️", desc: "Individual bed in a shared/PG unit. Only used for shared accommodations.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "unitId", t: "FK→Unit", d: "Parent unit" },
      { n: "bedNumber", t: "str", d: "Bed identifier" },
      { n: "sharingType", t: "enum", d: "single, double, triple sharing" },
      { n: "rentAmount", t: "num", d: "Rent for this bed" },
      { n: "depositAmount", t: "num", d: "Deposit for this bed" },
      { n: "unitNumber", t: "str", d: "Denormalized unit number" },
    ],
    connects: ["Unit", "TenantContract", "RentPayment", "MaintenanceQuery"],
  },
  Tenant: {
    group: "tenant", icon: "👤", desc: "A person renting a unit/bed. Can be primary or a family member (linked via parentTenantId).",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "accountId", t: "FK→Account", d: "Managing account" },
      { n: "userId", t: "FK→User", d: "Login credentials (if app user)" },
      { n: "name", t: "str", d: "Full name" },
      { n: "phone", t: "str", d: "Contact number" },
      { n: "idProofDocument", t: "str", d: "Aadhaar/ID document URL" },
      { n: "isPrimary", t: "bool", d: "true = main tenant, false = family member" },
      { n: "parentTenantId", t: "FK→Tenant", d: "Primary tenant (for family members)" },
      { n: "emergencyContactName", t: "str", d: "Emergency contact person" },
      { n: "emergencyContactPhone", t: "str", d: "Emergency phone" },
      { n: "occupation", t: "str", d: "Job/profession" },
      { n: "photo", t: "str", d: "Tenant photo URL" },
      { n: "familyMembers", t: "json", d: "Family member details" },
      { n: "familyMemberCount", t: "int", d: "Number of family members" },
    ],
    connects: ["Account", "User", "TenantContract", "RentPayment", "MaintenanceQuery"],
  },
  TenantContract: {
    group: "tenant", icon: "📄", desc: "The rental agreement between a Tenant and a Unit/Bed. Core business logic entity.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "accountId", t: "FK→Account", d: "Managing account" },
      { n: "tenantId", t: "FK→Tenant", d: "The renting tenant" },
      { n: "bedId", t: "FK→Bed", d: "Assigned bed (shared units)" },
      { n: "unitId", t: "FK→Unit", d: "Assigned unit" },
      { n: "contractType", t: "enum", d: "rent, lease, PG" },
      { n: "status", t: "enum", d: "active, expired, terminated" },
      { n: "tenantMode", t: "enum", d: "individual, family, bachelor" },
      { n: "rentDate", t: "int", d: "Day of month rent is due (1-28)" },
      { n: "rentShare", t: "num", d: "Tenant's share of rent" },
      { n: "totalCoTenants", t: "int", d: "Co-tenants sharing unit" },
      { n: "startDate", t: "date", d: "Contract start" },
      { n: "renewalDueDate", t: "date", d: "When renewal is needed" },
      { n: "rentAgreementFile", t: "str", d: "Uploaded agreement PDF" },
      { n: "leaseAgreementFile", t: "str", d: "Lease document" },
      { n: "businessName", t: "str", d: "For commercial tenants" },
      { n: "businessType", t: "str", d: "Type of business" },
      { n: "leasePeriodMonths", t: "int", d: "Lease duration" },
      { n: "leaseEndDate", t: "date", d: "Lease expiry" },
      { n: "noticePeriod", t: "int", d: "Required notice days" },
      { n: "lastRenewalCheckAt", t: "date", d: "Last renewal check" },
      { n: "leaseRenewalStatus", t: "enum", d: "pending, renewed, expired" },
    ],
    connects: ["Account", "Tenant", "Unit", "Bed", "RentPayment", "MaintenanceQuery"],
  },
  RentPayment: {
    group: "money", icon: "💰", desc: "Monthly rent record for a tenant. Generated each billing cycle. Tracks payment status.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "accountId", t: "FK→Account", d: "Managing account" },
      { n: "tenantId", t: "FK→Tenant", d: "Who owes rent" },
      { n: "contractId", t: "FK→TenantContract", d: "Under which agreement" },
      { n: "unitId", t: "FK→Unit", d: "Which unit" },
      { n: "bedId", t: "FK→Bed", d: "Which bed (if shared)" },
      { n: "month", t: "int", d: "Billing month (1-12)" },
      { n: "year", t: "int", d: "Billing year" },
      { n: "rentAmount", t: "num", d: "Amount due" },
      { n: "paidAmount", t: "num", d: "Amount actually paid" },
      { n: "status", t: "enum", d: "pending, paid, overdue, declined" },
      { n: "dueDate", t: "date", d: "Payment deadline" },
      { n: "paidDate", t: "date", d: "When payment was made" },
      { n: "requestedAt", t: "date", d: "When payment was requested" },
      { n: "approvedAt", t: "date", d: "When owner approved" },
      { n: "declinedAt", t: "date", d: "When owner declined" },
      { n: "declineReason", t: "str", d: "Why payment was rejected" },
      { n: "ownerRequestMessage", t: "str", d: "Message from owner" },
    ],
    connects: ["Account", "Tenant", "TenantContract", "Unit", "Bed", "RentPaymentTransaction"],
  },
  RentPaymentTransaction: {
    group: "money", icon: "🧾", desc: "Actual payment transaction against a RentPayment. Multiple partial payments possible.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "rentPaymentId", t: "FK→RentPayment", d: "Parent payment record" },
      { n: "amount", t: "num", d: "Transaction amount" },
      { n: "paidAt", t: "date", d: "Transaction timestamp" },
      { n: "paymentMethod", t: "enum", d: "UPI, cash, bank transfer, etc." },
      { n: "transactionRef", t: "str", d: "UPI ref / receipt number" },
      { n: "bankName", t: "str", d: "Bank used for transfer" },
      { n: "notes", t: "str", d: "Additional notes" },
      { n: "isSimulated", t: "bool", d: "Test/demo transaction flag" },
    ],
    connects: ["RentPayment"],
  },
  Plan: {
    group: "money", icon: "📦", desc: "Subscription plan that defines what features and limits an Account gets.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "name", t: "str", d: "Plan name (Basic, Pro, Enterprise)" },
      { n: "code", t: "str", d: "Plan code for internal use" },
      { n: "maxProperties", t: "int", d: "Max properties allowed" },
      { n: "maxStaff", t: "int", d: "Max staff members" },
      { n: "features", t: "json", d: "Feature flags and limits" },
      { n: "isActive", t: "bool", d: "Is plan available for purchase" },
      { n: "pricePerTenant", t: "num", d: "Per-tenant pricing" },
      { n: "defaultTenantLimit", t: "int", d: "Included tenants" },
    ],
    connects: ["Subscription", "Account"],
  },
  Subscription: {
    group: "money", icon: "🔄", desc: "An Account's active subscription to a Plan. Tracks billing and validity.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "accountId", t: "FK→Account", d: "Subscribing account" },
      { n: "planId", t: "FK→Plan", d: "Selected plan" },
      { n: "status", t: "enum", d: "active, expired, cancelled" },
      { n: "startedAt", t: "date", d: "Subscription start" },
      { n: "endsAt", t: "date", d: "Current period end" },
      { n: "nextBillingAt", t: "date", d: "Next charge date" },
      { n: "billingCycle", t: "enum", d: "monthly, quarterly, annual" },
      { n: "priceAtPurchase", t: "num", d: "Locked-in price" },
      { n: "purchasedTenants", t: "int", d: "Tenant slots purchased" },
      { n: "totalAmount", t: "num", d: "Total subscription cost" },
    ],
    connects: ["Account", "Plan"],
  },
  User: {
    group: "user", icon: "🔐", desc: "Authentication entity. One person = one User. Can be linked to multiple Accounts.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "phone", t: "str", d: "Phone (primary login)" },
      { n: "email", t: "str", d: "Email address" },
      { n: "isActive", t: "bool", d: "Account active flag" },
      { n: "passwordHash", t: "str", d: "Encrypted password" },
      { n: "name", t: "str", d: "Display name" },
      { n: "staffId", t: "str", d: "Staff reference if applicable" },
    ],
    connects: ["AccountUser", "Tenant", "UserDevice", "Notification", "Suggestion"],
  },
  AccountUser: {
    group: "user", icon: "👥", desc: "Links a User to an Account with a specific role (owner, manager, staff, tenant).",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "accountId", t: "FK→Account", d: "Which account" },
      { n: "userId", t: "FK→User", d: "Which user" },
      { n: "role", t: "enum", d: "owner, manager, staff, tenant" },
      { n: "status", t: "enum", d: "active, invited, disabled" },
      { n: "jobTitle", t: "str", d: "Position title" },
      { n: "name", t: "str", d: "Name within this account" },
      { n: "modulePermissions", t: "json", d: "Granular feature access" },
    ],
    connects: ["Account", "User", "StaffAssignment"],
  },
  StaffAssignment: {
    group: "user", icon: "📌", desc: "Assigns a staff member (AccountUser) to manage specific Properties.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "accountId", t: "FK→Account", d: "Account context" },
      { n: "staffMembershipId", t: "FK→AccountUser", d: "Staff member" },
      { n: "propertyId", t: "FK→Property", d: "Assigned property" },
    ],
    connects: ["Account", "AccountUser", "Property"],
  },
  UserDevice: {
    group: "user", icon: "📱", desc: "Registered devices for push notifications.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "userId", t: "FK→User", d: "Device owner" },
      { n: "deviceId", t: "str", d: "Device unique ID" },
      { n: "expoPushToken", t: "str", d: "Push notification token" },
      { n: "platform", t: "enum", d: "iOS, Android" },
      { n: "deviceName", t: "str", d: "e.g., iPhone 15" },
      { n: "isActive", t: "bool", d: "Currently in use" },
    ],
    connects: ["User"],
  },
  MaintenanceQuery: {
    group: "ops", icon: "🔧", desc: "Maintenance/repair request raised by a tenant. Tracked through resolution.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "accountId", t: "FK→Account", d: "Account context" },
      { n: "tenantId", t: "FK→Tenant", d: "Reporting tenant" },
      { n: "contractId", t: "FK→TenantContract", d: "Active contract" },
      { n: "unitId", t: "FK→Unit", d: "Affected unit" },
      { n: "bedId", t: "FK→Bed", d: "Affected bed" },
      { n: "issueType", t: "enum", d: "plumbing, electrical, etc." },
      { n: "issueName", t: "str", d: "Short title" },
      { n: "issueDescription", t: "str", d: "Detailed description" },
      { n: "issuePhoto", t: "str", d: "Photo evidence" },
      { n: "status", t: "enum", d: "open, in_progress, resolved, closed" },
      { n: "tenantConfirmed", t: "bool", d: "Tenant confirmed resolution" },
      { n: "resolvedAt", t: "date", d: "When issue was resolved" },
    ],
    connects: ["Account", "Tenant", "TenantContract", "Unit", "Bed"],
  },
  OwnerQuery: {
    group: "ops", icon: "❓", desc: "Support query from property owner/manager to the platform.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "queryNumber", t: "str", d: "Ticket number" },
      { n: "accountId", t: "FK→Account", d: "Querying account" },
      { n: "queryType", t: "enum", d: "billing, technical, feature" },
      { n: "queryPhoto", t: "str", d: "Screenshot/attachment" },
      { n: "status", t: "enum", d: "open, responded, closed" },
      { n: "responseMessage", t: "str", d: "Support response" },
      { n: "respondedAt", t: "date", d: "When support replied" },
      { n: "respondedBy", t: "str", d: "Support agent" },
    ],
    connects: ["Account"],
  },
  Suggestion: {
    group: "ops", icon: "💡", desc: "Feature request or improvement suggestion from users.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "accountId", t: "FK→Account", d: "Account context" },
      { n: "userId", t: "FK→User", d: "Suggesting user" },
      { n: "title", t: "str", d: "Suggestion title" },
      { n: "category", t: "enum", d: "feature, UX, bug, etc." },
      { n: "description", t: "str", d: "Full description" },
      { n: "status", t: "enum", d: "submitted, reviewed, planned, done" },
    ],
    connects: ["Account", "User"],
  },
  Notification: {
    group: "sys", icon: "🔔", desc: "System notification sent to a user (rent due, maintenance update, etc).",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "userId", t: "FK→User", d: "Recipient user" },
      { n: "type", t: "enum", d: "rent_reminder, maintenance, etc." },
      { n: "title", t: "str", d: "Notification title" },
      { n: "message", t: "str", d: "Notification body" },
      { n: "data", t: "json", d: "Payload data" },
      { n: "isRead", t: "bool", d: "Has user seen it" },
      { n: "accountId", t: "FK→Account", d: "Account context" },
      { n: "category", t: "enum", d: "payment, maintenance, system" },
      { n: "severity", t: "enum", d: "info, warning, critical" },
      { n: "dedupKey", t: "str", d: "Prevents duplicate notifications" },
      { n: "expiresAt", t: "date", d: "Auto-dismiss date" },
      { n: "groupKey", t: "str", d: "Group related notifications" },
    ],
    connects: ["User", "Account", "NotificationDelivery"],
  },
  NotificationDelivery: {
    group: "sys", icon: "📤", desc: "Tracks delivery of each notification across channels (push, SMS, email).",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "notificationId", t: "FK→Notification", d: "Parent notification" },
      { n: "channel", t: "enum", d: "push, sms, email, whatsapp" },
      { n: "status", t: "enum", d: "queued, sent, delivered, failed" },
      { n: "queuedAt", t: "date", d: "When queued" },
      { n: "sentAt", t: "date", d: "When sent" },
      { n: "deliveredAt", t: "date", d: "When confirmed delivered" },
      { n: "failedAt", t: "date", d: "If delivery failed" },
      { n: "failureReason", t: "str", d: "Error details" },
      { n: "retryCount", t: "int", d: "Retry attempts" },
    ],
    connects: ["Notification"],
  },
  AdminUser: {
    group: "sys", icon: "🛡️", desc: "Platform admin (internal team). Separate from regular users.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "email", t: "str", d: "Admin email" },
      { n: "passwordHash", t: "str", d: "Encrypted password" },
      { n: "name", t: "str", d: "Admin name" },
      { n: "role", t: "enum", d: "super_admin, support, etc." },
      { n: "isActive", t: "bool", d: "Active status" },
      { n: "lastLoginAt", t: "date", d: "Last login time" },
    ],
    connects: ["AdminAuditLog"],
  },
  AdminAuditLog: {
    group: "sys", icon: "📋", desc: "Logs every action taken by platform admins for security compliance.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "adminId", t: "FK→AdminUser", d: "Who did it" },
      { n: "action", t: "str", d: "What was done" },
      { n: "targetType", t: "str", d: "Entity type affected" },
      { n: "targetId", t: "str", d: "Entity ID affected" },
      { n: "metadata", t: "json", d: "Additional context" },
      { n: "ipAddress", t: "str", d: "Request IP" },
      { n: "userAgent", t: "str", d: "Browser/device info" },
    ],
    connects: ["AdminUser"],
  },
  AuditLog: {
    group: "sys", icon: "📝", desc: "General audit log for all user actions across the platform.",
    fields: [
      { n: "id", t: "PK", d: "Unique identifier" },
      { n: "actorId", t: "str", d: "Who performed action" },
      { n: "actorType", t: "enum", d: "user, admin, system" },
      { n: "action", t: "str", d: "Action performed" },
      { n: "entity", t: "str", d: "Affected entity type" },
      { n: "entityId", t: "str", d: "Affected entity ID" },
      { n: "changes", t: "json", d: "Before/after diff" },
      { n: "metadata", t: "json", d: "Extra context" },
    ],
    connects: [],
  },
  SystemConfig: {
    group: "sys", icon: "⚙️", desc: "Key-value configuration store for platform-wide settings.",
    fields: [
      { n: "key", t: "PK", d: "Setting name" },
      { n: "value", t: "str", d: "Setting value" },
      { n: "updatedAt", t: "date", d: "Last modified" },
      { n: "updatedBy", t: "str", d: "Who changed it" },
    ],
    connects: [],
  },
};

const groupMeta = {
  core: { name: "Core Property", desc: "The physical hierarchy: Account → Property → Unit → Bed", tables: ["Account", "Property", "Unit", "Bed"] },
  tenant: { name: "Tenant Management", desc: "People who rent and their agreements", tables: ["Tenant", "TenantContract"] },
  money: { name: "Financial", desc: "Payments, transactions, subscriptions", tables: ["RentPayment", "RentPaymentTransaction", "Plan", "Subscription"] },
  user: { name: "User & Access Control", desc: "Authentication, roles, permissions, devices", tables: ["User", "AccountUser", "StaffAssignment", "UserDevice"] },
  ops: { name: "Operations", desc: "Maintenance, support queries, feedback", tables: ["MaintenanceQuery", "OwnerQuery", "Suggestion"] },
  sys: { name: "System & Admin", desc: "Notifications, logging, configuration", tables: ["Notification", "NotificationDelivery", "AdminUser", "AdminAuditLog", "AuditLog", "SystemConfig"] },
};

const flowSteps = [
  { id: 1, title: "Platform Setup", color: "sys", icon: "⚙️", detail: "Platform admins configure SystemConfig and create Plans. AdminUser accounts are set up for internal team.", tables: ["SystemConfig", "Plan", "AdminUser"], arrow: "A Plan defines limits (max properties, staff, tenants) and pricing. This is configured ONCE by platform admins." },
  { id: 2, title: "Account Registration", color: "core", icon: "🏢", detail: "A landlord/organization signs up. A User is created for login, an Account is created for the business, and they're linked via AccountUser with 'owner' role.", tables: ["User", "Account", "AccountUser"], arrow: "The owner selects a Plan → a Subscription is created linking Account to Plan with billing details." },
  { id: 3, title: "Subscription Activation", color: "money", icon: "💳", detail: "The Account subscribes to a Plan. This determines their feature access and tenant/property limits.", tables: ["Subscription", "Plan"], arrow: "Now the owner can start adding properties within their plan limits." },
  { id: 4, title: "Property Onboarding", color: "core", icon: "🏠", detail: "Owner creates Properties under their Account. Each property gets Units added (rooms, flats, shops). For PG/hostel types, Beds are created within Units.", tables: ["Property", "Unit", "Bed"], arrow: "The physical hierarchy is: Account → Property → Unit → Bed. Each level has its own rent configuration." },
  { id: 5, title: "Staff Setup", color: "user", icon: "👥", detail: "Owner invites staff members. Each gets a User account, is linked to Account via AccountUser with role='staff', and gets StaffAssignment to specific Properties.", tables: ["User", "AccountUser", "StaffAssignment"], arrow: "Staff can only manage properties they're assigned to. modulePermissions controls feature access." },
  { id: 6, title: "Tenant Move-In", color: "tenant", icon: "👤", detail: "A tenant is registered with personal details, ID proof, and emergency contacts. They may optionally get a User account for app access. A TenantContract is created linking them to a Unit/Bed.", tables: ["Tenant", "TenantContract", "User"], arrow: "The contract defines: rent amount, due date, start date, lease period, notice period, and renewal terms." },
  { id: 7, title: "Monthly Rent Cycle", color: "money", icon: "💰", detail: "Each month, RentPayment records are auto-generated for active contracts. When a tenant pays, a RentPaymentTransaction is created. Payments can be partial.", tables: ["RentPayment", "RentPaymentTransaction"], arrow: "Flow: Generated → Tenant Pays → Owner Reviews → Approved/Declined. Overdue tracking is automatic." },
  { id: 8, title: "Day-to-Day Operations", color: "ops", icon: "🔧", detail: "Tenants raise MaintenanceQueries for repairs. Owners can raise OwnerQueries for platform support. Anyone can submit Suggestions.", tables: ["MaintenanceQuery", "OwnerQuery", "Suggestion"], arrow: "Maintenance flow: Tenant Reports → Staff Reviews → Work Done → Tenant Confirms Resolution." },
  { id: 9, title: "Notifications & Tracking", color: "sys", icon: "🔔", detail: "Every important event triggers a Notification. Each gets NotificationDelivery records for each channel (push, SMS, email, WhatsApp).", tables: ["Notification", "NotificationDelivery", "UserDevice"], arrow: "Push notifications use the expoPushToken stored in UserDevice. Delivery failures trigger retries." },
  { id: 10, title: "Audit & Compliance", color: "sys", icon: "📋", detail: "All user actions are logged in AuditLog with before/after diffs. Admin actions go to AdminAuditLog with IP tracking.", tables: ["AuditLog", "AdminAuditLog"], arrow: "Every create, update, delete is tracked with who, what, when, and the exact changes made." },
];

function TypeBadge({ t }) {
  const colors = { PK: "#eab308", FK: "#60a5fa", str: "#94a3b8", int: "#a78bfa", num: "#34d399", bool: "#fb923c", enum: "#f472b6", json: "#38bdf8", date: "#a3e635" };
  const isFK = t.startsWith("FK");
  const bg = isFK ? colors.FK : (colors[t] || "#64748b");
  return (
    <span style={{ background: `${bg}22`, color: bg, border: `1px solid ${bg}44`, borderRadius: 4, padding: "1px 6px", fontSize: 10, fontWeight: 600, fontFamily: "monospace", whiteSpace: "nowrap" }}>
      {t}
    </span>
  );
}

function App() {
  const [view, setView] = useState("flow");
  const [selectedTable, setSelectedTable] = useState(null);
  const [hoveredTable, setHoveredTable] = useState(null);

  const tableData = selectedTable ? schema[selectedTable] : null;
  const col = tableData ? C[tableData.group] : null;

  return (
    <div style={{ background: "#060b18", minHeight: "100vh", fontFamily: "'Inter',system-ui,sans-serif", color: "#e2e8f0" }}>
      <div style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)", borderBottom: "1px solid #1e293b", padding: "20px 24px" }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0, background: "linear-gradient(90deg,#60a5fa,#a78bfa,#f472b6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Property Management System
        </h1>
        <p style={{ color: "#64748b", fontSize: 12, margin: "4px 0 16px" }}>Complete Database Schema — {Object.keys(schema).length} Tables · 6 Modules</p>
        <div style={{ display: "flex", gap: 6 }}>
          {[{ k: "flow", l: "📊 Data Flow" }, { k: "explore", l: "🔍 Explore Tables" }, { k: "relations", l: "🔗 Relationships" }].map(v => (
            <button key={v.k} onClick={() => { setView(v.k); setSelectedTable(null); }}
              style={{ padding: "7px 14px", borderRadius: 8, border: view === v.k ? "1px solid #3b82f6" : "1px solid #1e293b", background: view === v.k ? "#1e3a5f" : "#0f172a", color: view === v.k ? "#93c5fd" : "#64748b", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
              {v.l}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: "20px 24px", maxWidth: 1200, margin: "0 auto" }}>
        {view === "flow" && (
          <div>
            <div style={{ marginBottom: 20, padding: 16, background: "#0f172a", borderRadius: 12, border: "1px solid #1e293b" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 }}>How It All Works Together</div>
              <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.7 }}>
                This system manages the complete lifecycle of rental properties — from registering a landlord's account, setting up properties with units and beds, onboarding tenants with contracts, collecting rent with full transaction history, handling maintenance requests, and tracking everything with notifications and audit logs.
              </div>
            </div>
            {flowSteps.map((step, i) => {
              const sc = C[step.color];
              return (
                <div key={step.id} style={{ display: "flex", gap: 16, marginBottom: 4 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 40 }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: `linear-gradient(135deg, ${sc.accent}, ${sc.accent}88)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0, boxShadow: `0 0 20px ${sc.glow}`, border: `2px solid ${sc.accent}` }}>
                      {step.icon}
                    </div>
                    {i < flowSteps.length - 1 && <div style={{ width: 2, flexGrow: 1, background: `linear-gradient(${sc.accent}66, ${C[flowSteps[i + 1].color].accent}66)`, minHeight: 20 }} />}
                  </div>
                  <div style={{ flex: 1, paddingBottom: 20 }}>
                    <div style={{ background: sc.card, border: `1px solid ${sc.border}`, borderRadius: 12, padding: 16, boxShadow: `0 4px 24px ${sc.glow}` }}>
                      <div style={{ fontSize: 15, fontWeight: 700, color: sc.text, marginBottom: 6 }}>Step {step.id}: {step.title}</div>
                      <div style={{ fontSize: 12, color: "#cbd5e1", lineHeight: 1.7, marginBottom: 10 }}>{step.detail}</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                        {step.tables.map(t => (
                          <span key={t} onClick={() => { setSelectedTable(t); setView("explore"); }}
                            style={{ background: `${sc.accent}18`, border: `1px solid ${sc.accent}44`, borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 600, color: sc.text, cursor: "pointer" }}>
                            {schema[t]?.icon} {t}
                          </span>
                        ))}
                      </div>
                      <div style={{ fontSize: 11, color: "#64748b", fontStyle: "italic", borderTop: `1px solid ${sc.border}`, paddingTop: 8 }}>💡 {step.arrow}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view === "explore" && (
          <div style={{ display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div style={{ minWidth: 240, maxWidth: 300, flex: "0 0 auto" }}>
              {Object.entries(groupMeta).map(([gk, gv]) => {
                const gc = C[gk];
                return (
                  <div key={gk} style={{ marginBottom: 10 }}>
                    <div style={{ color: gc.text, fontWeight: 700, fontSize: 12, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>{gv.name}</div>
                    {gv.tables.map(t => (
                      <div key={t} onClick={() => setSelectedTable(t)}
                        style={{ padding: "8px 12px", borderRadius: 8, cursor: "pointer", marginBottom: 3, fontSize: 13, background: selectedTable === t ? gc.card : "transparent", border: selectedTable === t ? `1px solid ${gc.border}` : "1px solid transparent", color: selectedTable === t ? gc.text : "#94a3b8", fontWeight: selectedTable === t ? 600 : 400 }}>
                        {schema[t].icon} {t}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
            <div style={{ flex: 1, minWidth: 300 }}>
              {tableData ? (
                <div style={{ background: col.card, border: `1px solid ${col.border}`, borderRadius: 14, overflow: "hidden", boxShadow: `0 8px 32px ${col.glow}` }}>
                  <div style={{ padding: "16px 20px", borderBottom: `1px solid ${col.border}` }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: col.text }}>{tableData.icon} {selectedTable}</div>
                    <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 4, lineHeight: 1.6 }}>{tableData.desc}</div>
                  </div>
                  <div style={{ padding: "12px 20px" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Fields ({tableData.fields.length})</div>
                    {tableData.fields.map((f, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", borderRadius: 6, background: i % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent" }}>
                        <code style={{ color: f.t === "PK" ? "#eab308" : f.t.startsWith("FK") ? "#60a5fa" : "#e2e8f0", fontWeight: f.t === "PK" ? 700 : 500, fontSize: 12.5, minWidth: 160 }}>{f.n}</code>
                        <TypeBadge t={f.t} />
                        <span style={{ color: "#64748b", fontSize: 11.5, flex: 1 }}>{f.d}</span>
                      </div>
                    ))}
                  </div>
                  {tableData.connects.length > 0 && (
                    <div style={{ padding: "12px 20px 16px", borderTop: `1px solid ${col.border}` }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Connected Tables</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {tableData.connects.map(ct => {
                          const ctc = C[schema[ct]?.group] || C.sys;
                          return (
                            <span key={ct} onClick={() => setSelectedTable(ct)}
                              style={{ background: `${ctc.accent}18`, border: `1px solid ${ctc.accent}44`, borderRadius: 6, padding: "4px 10px", fontSize: 11, color: ctc.text, cursor: "pointer", fontWeight: 600 }}>
                              {schema[ct]?.icon} {ct}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "60px 20px", color: "#475569" }}>
                  <div style={{ fontSize: 40, marginBottom: 10 }}>👈</div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Select a table to explore</div>
                  <div style={{ fontSize: 12, marginTop: 4 }}>Click any table name to see its fields, types, and connections</div>
                </div>
              )}
            </div>
          </div>
        )}

        {view === "relations" && (
          <div>
            <div style={{ marginBottom: 16, padding: 14, background: "#0f172a", borderRadius: 10, border: "1px solid #1e293b" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>Entity Relationship Map</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>Hover over any table to highlight its connections. Click to explore in detail.</div>
            </div>
            {Object.entries(groupMeta).map(([gk, gv]) => {
              const gc = C[gk];
              return (
                <div key={gk} style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: gc.text, marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 12, height: 12, borderRadius: 3, background: gc.accent }} />
                    {gv.name}
                    <span style={{ color: "#475569", fontWeight: 400, fontSize: 11 }}>— {gv.desc}</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {gv.tables.map(t => {
                      const td = schema[t];
                      const isHovered = hoveredTable === t;
                      const isConnected = hoveredTable && schema[hoveredTable]?.connects.includes(t);
                      const dimmed = hoveredTable && !isHovered && !isConnected;
                      return (
                        <div key={t} onMouseEnter={() => setHoveredTable(t)} onMouseLeave={() => setHoveredTable(null)}
                          onClick={() => { setSelectedTable(t); setView("explore"); }}
                          style={{ background: isHovered ? gc.card : isConnected ? `${gc.accent}11` : "#0a0f1a", border: `1.5px solid ${isHovered ? gc.accent : isConnected ? `${gc.accent}66` : "#1e293b"}`, borderRadius: 10, padding: "10px 14px", cursor: "pointer", minWidth: 160, maxWidth: 220, opacity: dimmed ? 0.3 : 1, transition: "all 0.2s", boxShadow: isHovered ? `0 0 20px ${gc.glow}` : "none" }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: isHovered ? gc.text : "#cbd5e1", marginBottom: 4 }}>{td.icon} {t}</div>
                          <div style={{ fontSize: 10.5, color: "#64748b", marginBottom: 6, lineHeight: 1.4 }}>{td.desc.substring(0, 60)}...</div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                            {td.connects.slice(0, 5).map(ct => {
                              const cc = C[schema[ct]?.group];
                              return (
                                <span key={ct} style={{ fontSize: 9, padding: "1px 5px", borderRadius: 3, background: hoveredTable === ct ? `${cc?.accent}44` : "#111827", color: hoveredTable === ct ? cc?.text : "#475569", border: `1px solid ${hoveredTable === ct ? cc?.accent + "66" : "#1e293b"}` }}>
                                  →{ct}
                                </span>
                              );
                            })}
                            {td.connects.length > 5 && <span style={{ fontSize: 9, color: "#475569" }}>+{td.connects.length - 5}</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            <div style={{ marginTop: 20, padding: 16, background: "#0f172a", borderRadius: 10, border: "1px solid #1e293b" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Key Design Patterns</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 10 }}>
                {[
                  { t: "🏢 Central Hub", d: "Account is the God entity — it connects to Properties, Tenants, Contracts, Payments, Staff, Notifications, and Queries. Multi-tenancy is achieved through accountId on nearly every table." },
                  { t: "🏠 Physical Hierarchy", d: "Account → Property → Unit → Bed. This 4-level hierarchy handles everything from apartment complexes to PG hostels with shared beds." },
                  { t: "📄 Contract as Bridge", d: "TenantContract is the most complex table — it bridges Tenant ↔ Unit/Bed and carries all agreement terms, rent schedules, and renewal logic." },
                  { t: "💰 Payment Chain", d: "RentPayment (monthly record) → RentPaymentTransaction (actual money movement). Supports partial payments and owner approval workflow." },
                  { t: "👤 Dual Identity", d: "User (auth/login) is separate from Tenant (rental profile). A tenant may or may not have app access. AccountUser handles multi-account roles." },
                  { t: "🔔 Delivery Tracking", d: "Notification → NotificationDelivery separates the 'what' from the 'how'. One notification can be delivered via push, SMS, email, WhatsApp — each tracked independently." },
                ].map((p, i) => (
                  <div key={i} style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 8, padding: 12 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>{p.t}</div>
                    <div style={{ fontSize: 11.5, color: "#94a3b8", lineHeight: 1.6 }}>{p.d}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
