import { useEffect, useState } from 'react';
import { useZohorDemoStore } from '../shared/zohorDemoStore';
import { PublicLayout } from './components/PublicLayout';
import { WelcomeSplash } from './components/WelcomeSplash';
import {
  PublicArticleDetailPage,
  PublicArticlesPage,
} from './pages/PublicArticlesPages';
import {
  PublicClaimsPage,
  PublicDiscussionsPage,
} from './pages/PublicCommunityPages';
import { PublicHomePage } from './pages/PublicHomePage';
import {
  PublicGlossaryDetailPage,
  PublicGlossaryPage,
  PublicLearningDetailPage,
  PublicLearningPage,
} from './pages/PublicLearningAndGlossaryPages';
import {
  PublicLectureDetailPage,
  PublicLecturesPage,
  PublicLibraryPage,
  PublicSourceDetailPage,
} from './pages/PublicLecturesAndLibraryPages';
import {
  PublicNarrationDetailPage,
  PublicNarrationsPage,
} from './pages/PublicNarrationsPages';
import {
  PublicAboutPage,
  PublicNotFoundPage,
  PublicQuranPage,
  PublicSearchPage,
} from './pages/PublicSearchAndMiscPages';
import {
  PublicTopicDetailPage,
  PublicTopicsPage,
} from './pages/PublicTopicsPages';
import { parsePublicRouteFromHash } from './types';

interface PublicSiteAppProps {
  onOpenAdmin: () => void;
}

export function PublicSiteApp({ onOpenAdmin }: PublicSiteAppProps) {
  const {
    siteSettings,
    hasDismissedWelcomeSplash,
    dismissWelcomeSplash,
  } = useZohorDemoStore();

  const [currentHash, setCurrentHash] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.hash || '#site' : '#site',
  );

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash || '#site');
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateHash = (hash: string) => {
    const normalized = hash.startsWith('#') ? hash : `#${hash}`;
    if (typeof window !== 'undefined') {
      window.location.hash = normalized;
    }
    setCurrentHash(normalized);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const route = parsePublicRouteFromHash(currentHash);

  const shouldShowSplash =
    route.page === 'home' &&
    siteSettings.identity.welcomeSplashEnabled &&
    !hasDismissedWelcomeSplash;

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <PublicHomePage onNavigateHash={navigateHash} />;
      case 'topics':
        return <PublicTopicsPage onNavigateHash={navigateHash} />;
      case 'topic_detail':
        return (
          <PublicTopicDetailPage
            topicId={route.id}
            onNavigateHash={navigateHash}
          />
        );
      case 'narrations':
        return <PublicNarrationsPage onNavigateHash={navigateHash} />;
      case 'narration_detail':
        return (
          <PublicNarrationDetailPage
            itemId={route.id}
            onNavigateHash={navigateHash}
          />
        );
      case 'quran':
        return <PublicQuranPage onNavigateHash={navigateHash} />;
      case 'articles':
        return <PublicArticlesPage onNavigateHash={navigateHash} />;
      case 'article_detail':
        return (
          <PublicArticleDetailPage
            articleId={route.id}
            onNavigateHash={navigateHash}
          />
        );
      case 'lectures':
        return <PublicLecturesPage onNavigateHash={navigateHash} />;
      case 'lecture_detail':
        return (
          <PublicLectureDetailPage
            lectureId={route.id}
            onNavigateHash={navigateHash}
          />
        );
      case 'library':
        return <PublicLibraryPage onNavigateHash={navigateHash} />;
      case 'source_detail':
        return (
          <PublicSourceDetailPage
            sourceId={route.id}
            onNavigateHash={navigateHash}
          />
        );
      case 'learning':
        return <PublicLearningPage onNavigateHash={navigateHash} />;
      case 'learning_detail':
        return (
          <PublicLearningDetailPage
            pathId={route.id}
            onNavigateHash={navigateHash}
          />
        );
      case 'glossary':
        return <PublicGlossaryPage onNavigateHash={navigateHash} />;
      case 'glossary_detail':
        return (
          <PublicGlossaryDetailPage
            termId={route.id}
            onNavigateHash={navigateHash}
          />
        );
      case 'claims':
        return <PublicClaimsPage onNavigateHash={navigateHash} />;
      case 'discussions':
        return <PublicDiscussionsPage />;
      case 'about':
        return <PublicAboutPage onNavigateHash={navigateHash} />;
      case 'search':
        return (
          <PublicSearchPage
            initialQuery={route.query}
            onNavigateHash={navigateHash}
          />
        );
      case 'not_found':
        return (
          <PublicNotFoundPage
            rawPath={route.rawPath}
            onNavigateHash={navigateHash}
          />
        );
    }
  };

  return (
    <>
      {shouldShowSplash && (
        <WelcomeSplash
          imageAssetPath={siteSettings.identity.welcomeSplashAsset}
          siteName={siteSettings.identity.siteName}
          persianTitle={siteSettings.identity.persianTitle}
          shortDescription={siteSettings.identity.shortDescription}
          onComplete={dismissWelcomeSplash}
        />
      )}
      <PublicLayout
        currentHash={currentHash}
        onNavigateHash={navigateHash}
        onOpenAdmin={onOpenAdmin}
      >
        {renderPage()}
      </PublicLayout>
    </>
  );
}
