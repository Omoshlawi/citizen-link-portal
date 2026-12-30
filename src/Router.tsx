import { ReactNode } from 'react';
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router-dom';
import {
  AboutUsPage,
  ChangeEmailVerifyPage,
  ContactUsPage,
  ForgotPasswordPage,
  HowItWorksPage,
  LoginPage,
  // RegisterPage, // see the commented-out /register route below
  ResetPasswordPage,
  TwoFactorVerifyPage,
  VerifyEmailPage,
} from '@/features/landing/pages';
import {
  AddressesTab,
  AddressManagementPage,
  HierarchyTab,
  LocalesTab,
} from './features/addresses/pages';
import {
  DocumentTypesPage,
  IAMPage,
  ResourcesTab,
  RolesTab,
  SystemSettingsPage,
  TransitionReasonsPage,
  UsersTab,
} from './features/admin/pages';
import {
  CaseAdditionalTab,
  CaseAiProcessingTab,
  CaseCustodyTab,
  CaseDetailsTab,
  CaseDocumentTab,
  CaseExchangesTab,
  CaseImagesTab,
  CaseLocationTab,
  DocumentCaseDetail,
  DocumentCasesPage,
  DocumentCasesTable,
} from './features/cases/pages';
import { ChatReportDetailPage, ChatReportsPage } from './features/chat-reports/pages';
import {
  ClaimAttachmentsTab,
  ClaimCasesComparisonTab,
  ClaimDetailPage,
  ClaimExchangesTab,
  ClaimsPage,
} from './features/claims/pages';
import {
  CustodyListPage,
  DocumentOperationTypesPage,
  HeldDocumentsTab,
  OperationsTab,
} from './features/custody/pages';
import { DashboardLayout } from './features/dashboard/components';
import { RequirePagePermission, RequireStaffAccess } from './features/dashboard/navigation';
import { DashboardPage } from './features/dashboard/pages/DashboardPage';
import { ConfirmDeliveryPage, OpenCasePage } from './features/deep-link/pages';
import { HandoversPage } from './features/exchange/pages';
import { AuthLayout, LoginRequired } from './features/landing/components';
import LandingLayout from './features/landing/pages/LandingLayout';
import { RecordedMatchesTab, SemanticMatchesTab } from './features/matches/components';
import {
  MatchAnalysisRoute,
  MatchComparisonRoute,
  MatchDetailPage,
  MatchesPage,
  MatchImagesRoute,
} from './features/matches/pages';
import {
  OrganizationContextRequired,
  OrganizationSelectionLayout,
} from './features/organization-context/components';
import { OrganizationSelectionPage } from './features/organization-context/pages';
import {
  AcceptInvitationPage,
  DesksTab,
  DetailsTab,
  InvitationsTab,
  MembersTab,
  MyOrganizationPage,
  OrganizationRolesTab,
  OrganizationsPage,
} from './features/organizations/pages';
import {
  PasswordSettings,
  ProfileSettings,
  SettingsPage,
  TwoFactorSettings,
} from './features/settings';
import { StatusTransitionsPage } from './features/status-transitions/pages';
import { TemplateDetailPage, TemplatesPage } from './features/templates/pages';
import UiComponents from './features/ui/UiComponents';
import { UserDetailPage } from './features/users/pages';

/** Wraps a dashboard page route in its `PAGE_PERMISSIONS` guard; child routes inherit it. */
const gated = (page: string, element: ReactNode) => (
  <RequirePagePermission page={page}>{element}</RequirePagePermission>
);

const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingLayout />,
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      {
        path: '/about',
        element: <AboutUsPage />,
      },
      {
        path: '/how-it-works',
        element: <HowItWorksPage />,
      },
      {
        path: '/contact',
        element: <ContactUsPage />,
      },
    ],
  },
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      // Self-registration is disabled in the portal: citizens sign up in the
      // mobile app, and staff accounts are created for them and the credentials
      // issued. Kept rather than deleted so it can be switched back on.
      // {
      //   path: '/register',
      //   element: <RegisterPage />,
      // },
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/forgot-password',
        element: <ForgotPasswordPage />,
      },
      {
        path: '/reset-password',
        element: <ResetPasswordPage />,
      },
      {
        path: '/two-factor-verify',
        element: <TwoFactorVerifyPage />,
      },
      {
        path: '/verify-email',
        element: <VerifyEmailPage />,
      },
      {
        path: '/change-email-verify',
        element: <ChangeEmailVerifyPage />,
      },
    ],
  },
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      { path: '/open/:resource', element: <OpenCasePage /> },
      { path: '/open/:resource/:id', element: <OpenCasePage /> },
      { path: '/accept-invitation/:id', element: <AcceptInvitationPage /> },
      { path: '/delivery/confirm', element: <ConfirmDeliveryPage /> },
    ],
  },
  {
    path: '/select-organization',
    element: (
      <LoginRequired redirectTo="/login">
        <RequireStaffAccess>
          <OrganizationSelectionLayout />
        </RequireStaffAccess>
      </LoginRequired>
    ),
    children: [{ index: true, element: <OrganizationSelectionPage /> }],
  },
  {
    path: '/dashboard',
    element: (
      <LoginRequired>
        <RequireStaffAccess>
          <OrganizationContextRequired>
            <DashboardLayout />
          </OrganizationContextRequired>
        </RequireStaffAccess>
      </LoginRequired>
    ),
    children: [
      {
        path: '',
        element: <Outlet />,
        children: [
          { index: true, element: <DashboardPage /> },
          {
            path: 'cases',
            element: gated('cases', <Outlet />),
            children: [
              {
                element: <DocumentCasesPage />,
                children: [
                  { index: true, element: <DocumentCasesTable type="all" /> },
                  { path: 'lost', element: <DocumentCasesTable type="lost" /> },
                  { path: 'found', element: <DocumentCasesTable type="found" /> },
                ],
              },
              {
                path: ':reportId',
                element: <DocumentCaseDetail />,
                children: [
                  { index: true, element: <Navigate to="document" replace /> },
                  { path: 'document', element: <CaseDocumentTab /> },
                  { path: 'images', element: <CaseImagesTab /> },
                  { path: 'location', element: <CaseLocationTab /> },
                  { path: 'details', element: <CaseDetailsTab /> },
                  { path: 'additional', element: <CaseAdditionalTab /> },
                  { path: 'ai-processing', element: <CaseAiProcessingTab /> },
                  { path: 'exchanges', element: <CaseExchangesTab /> },
                  { path: 'custody', element: <CaseCustodyTab /> },
                ],
              },
            ],
          },
          {
            path: 'settings',
            element: <SettingsPage />,
            children: [
              { index: true, element: <Navigate to="profile" replace /> },
              { path: 'profile', element: <ProfileSettings /> },
              { path: 'change-password', element: <PasswordSettings /> },
              { path: 'two-factor', element: <TwoFactorSettings /> },
            ],
          },
          {
            path: 'claims',
            element: gated('claims', <Outlet />),
            children: [
              { index: true, element: <ClaimsPage /> },
              {
                path: ':claimId',
                element: <ClaimDetailPage />,
                children: [
                  { index: true, element: <Navigate to="cases-comparison" replace /> },
                  { path: 'cases-comparison', element: <ClaimCasesComparisonTab /> },
                  { path: 'attachments', element: <ClaimAttachmentsTab /> },
                  { path: 'exchanges', element: <ClaimExchangesTab /> },
                ],
              },
            ],
          },
          {
            path: 'matches',
            element: gated('matches', <Outlet />),
            children: [
              {
                element: <MatchesPage />,
                children: [
                  { index: true, element: <RecordedMatchesTab /> },
                  { path: 'semantic', element: <SemanticMatchesTab /> },
                ],
              },
              {
                path: ':matchId',
                element: <MatchDetailPage />,
                children: [
                  { index: true, element: <Navigate to="comparison" replace /> },
                  { path: 'comparison', element: <MatchComparisonRoute /> },
                  { path: 'analysis', element: <MatchAnalysisRoute /> },
                  { path: 'images', element: <MatchImagesRoute /> },
                ],
              },
            ],
          },
          {
            path: 'status-transitions',
            element: gated('status-transitions', <StatusTransitionsPage />),
          },
          {
            path: 'custody',
            element: gated('custody', <CustodyListPage />),
            children: [
              { index: true, element: <HeldDocumentsTab /> },
              { path: 'operations', element: <OperationsTab /> },
            ],
          },
          { path: 'handovers', element: gated('handovers', <HandoversPage />) },
          {
            path: 'document-operation-types',
            element: gated('document-operation-types', <DocumentOperationTypesPage />),
          },
          {
            path: 'organization',
            element: gated('organization', <MyOrganizationPage />),
            children: [
              { index: true, element: <Navigate to="members" replace /> },
              { path: 'members', element: <MembersTab /> },
              { path: 'invitations', element: <InvitationsTab /> },
              { path: 'roles', element: <OrganizationRolesTab /> },
              { path: 'desks', element: <DesksTab /> },
              { path: 'details', element: <DetailsTab /> },
            ],
          },
          { path: 'organizations', element: gated('organizations', <OrganizationsPage />) },
          { path: 'components', element: <UiComponents /> },
          {
            path: 'document-types',
            element: gated('document-types', <DocumentTypesPage />),
          },
          {
            path: 'system-settings',
            element: gated('system-settings', <SystemSettingsPage />),
          },
          {
            path: 'status-transition-reasons',
            element: gated('status-transition-reasons', <TransitionReasonsPage />),
          },
          {
            path: 'iam',
            element: gated('iam', <IAMPage />),
            children: [
              { index: true, element: <Navigate to="users" replace /> },
              { path: 'users', element: <UsersTab /> },
              { path: 'roles', element: <RolesTab /> },
              { path: 'resources', element: <ResourcesTab /> },
            ],
          },
          {
            path: 'address-management',
            element: gated('address-management', <AddressManagementPage />),
            children: [
              { index: true, element: <Navigate to="hierarchy" replace /> },
              { path: 'hierarchy', element: <HierarchyTab /> },
              { path: 'locales', element: <LocalesTab /> },
              { path: 'addresses', element: <AddressesTab /> },
            ],
          },
          {
            path: 'users',
            element: gated('users', <Outlet />),
            children: [{ path: ':id', element: <UserDetailPage /> }],
          },
          {
            path: 'templates',
            element: gated('templates', <Outlet />),
            children: [
              { index: true, element: <TemplatesPage /> },
              { path: ':id', element: <TemplateDetailPage /> },
            ],
          },
          {
            path: 'chat-reports',
            element: gated('chat-reports', <Outlet />),
            children: [
              { index: true, element: <ChatReportsPage /> },
              { path: ':reportId', element: <ChatReportDetailPage /> },
            ],
          },
        ],
      },
    ],
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
