import React, { Suspense, lazy } from 'react';
import { MotionConfig } from 'motion/react';
import { useRouter } from './lib/router';

const HomePage = lazy(() => import('./pages/HomePage'));
const BuilderPage = lazy(() => import('./pages/BuilderPage'));
const TemplatesPage = lazy(() => import('./pages/TemplatesPage'));
const TemplateDetailPage = lazy(() => import('./pages/TemplateDetailPage'));
const ExamplesPage = lazy(() => import('./pages/ExamplesPage'));
const ExampleDetailPage = lazy(() => import('./pages/ExampleDetailPage'));
const GuidesPage = lazy(() => import('./pages/GuidesPage'));
const GuideDetailPage = lazy(() => import('./pages/GuideDetailPage'));
const PreviewPage = lazy(() => import('./pages/PreviewPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function RouteLoadingFallback() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-[#FAFAF7] dark:bg-[#0B1020] text-[#475569] dark:text-[#CBD5E1] text-sm">
      <div className="flex items-center gap-2.5">
        <div
          aria-hidden="true"
          className="w-4 h-4 rounded-full border-2 border-[#3B5BDB] dark:border-[#748FFC] border-t-transparent animate-spin"
        />
        <span>Loading workspace...</span>
      </div>
    </div>
  );
}

export default function App() {
  const { match } = useRouter();

  const renderRoute = () => {
    switch (match.id) {
      case 'home':
        return <HomePage />;
      case 'builder':
        return <BuilderPage />;
      case 'templates':
        return <TemplatesPage />;
      case 'template-detail':
        return <TemplateDetailPage slug={match.params.slug} />;
      case 'examples':
        return <ExamplesPage />;
      case 'example-detail':
        return <ExampleDetailPage slug={match.params.slug} />;
      case 'guides':
        return <GuidesPage />;
      case 'guide-detail':
        return <GuideDetailPage slug={match.params.slug} />;
      case 'preview':
        return <PreviewPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'privacy':
        return <PrivacyPage />;
      case 'terms':
        return <TermsPage />;
      case 'not-found':
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<RouteLoadingFallback />}>{renderRoute()}</Suspense>
    </MotionConfig>
  );
}
