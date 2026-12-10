import './App.css'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import VisualEditAgent from '@/lib/VisualEditAgent'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ErrorBoundary from '@/components/ErrorBoundary';
import AuthGate from '@/components/AuthGate';
import LoginRecovery from '@/components/LoginRecovery';
import ManageMeals from '@/pages/ManageMeals';
import Meals from '@/pages/Meals';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const GATED_PAGES = new Set([
  'Checkout', 'SubscriptionCheckout', 'Account', 'Orders',
  'Deliveries', 'ManageSubscription', 'MealPlanner',
  'AdminData', 'ManageBlog', 'MealPopularity'
]);

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

  // Public pages render straight away; pages that need sign-in wait inside AuthGate.
  // Only hard-block for unregistered users; auth_required no longer blocks the
  // whole app — browsing pages stay viewable and gated pages prompt sign-in.
  if (authError && authError.type === 'user_not_registered') {
    return <UserNotRegisteredError />;
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <MainPage />
        </LayoutWrapper>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>
              {GATED_PAGES.has(path) ? <AuthGate><Page /></AuthGate> : <Page />}
            </LayoutWrapper>
          }
        />
      ))}
      <Route path="/ManageMeals" element={
        <LayoutWrapper currentPageName="ManageMeals">
          <AuthGate><ManageMeals /></AuthGate>
        </LayoutWrapper>
      } />
      <Route path="/meals/:slug" element={
        <LayoutWrapper currentPageName="Meals">
          <Meals />
        </LayoutWrapper>
      } />
      <Route path="/login" element={<LoginRecovery />} />
      <Route path="*" element={
        <LayoutWrapper currentPageName="NotFound">
          <PageNotFound />
        </LayoutWrapper>
      } />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <NavigationTracker />
          <ErrorBoundary>
            <AuthenticatedApp />
          </ErrorBoundary>
        </Router>
        <Toaster />
        <VisualEditAgent />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App