/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AdminApp } from './admin/AdminApp';
import { PublicSiteApp } from './public-site/PublicSiteApp';
import { isPublicSiteHash } from './public-site/types';
import {
  useZohorDemoStore,
  ZohorDemoStoreProvider,
} from './shared/zohorDemoStore';

function ZohorShellRouter() {
  const {
    banners,
    setBanners,
    contents,
    setContents,
    topics,
    setTopics,
    sources,
    setSources,
    comments,
    setComments,
    questions,
    setQuestions,
    learningPaths,
    setLearningPaths,
    glossaryTerms,
    setGlossaryTerms,
    siteSettings,
    setSiteSettings,
  } = useZohorDemoStore();

  const [surface, setSurface] = useState<'admin' | 'public'>(() =>
    typeof window !== 'undefined' && isPublicSiteHash(window.location.hash)
      ? 'public'
      : 'admin',
  );

  useEffect(() => {
    const handleHashChange = () => {
      setSurface(isPublicSiteHash(window.location.hash) ? 'public' : 'admin');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleOpenPublicSite = () => {
    if (typeof window !== 'undefined') {
      window.location.hash = '#site';
    }
    setSurface('public');
  };

  const handleOpenAdmin = () => {
    if (typeof window !== 'undefined') {
      window.location.hash = '#dashboard';
    }
    setSurface('admin');
  };

  if (surface === 'public') {
    return <PublicSiteApp onOpenAdmin={handleOpenAdmin} />;
  }

  return (
    <AdminApp
      onOpenPublicSite={handleOpenPublicSite}
      banners={banners}
      onBannersChange={setBanners}
      contents={contents}
      onContentsChange={setContents}
      topics={topics}
      onTopicsChange={setTopics}
      sources={sources}
      onSourcesChange={setSources}
      comments={comments}
      onCommentsChange={setComments}
      questions={questions}
      onQuestionsChange={setQuestions}
      learningPaths={learningPaths}
      onLearningPathsChange={setLearningPaths}
      glossaryTerms={glossaryTerms}
      onGlossaryTermsChange={setGlossaryTerms}
      siteSettings={siteSettings}
      onSiteSettingsChange={setSiteSettings}
    />
  );
}

export default function App() {
  return (
    <ZohorDemoStoreProvider>
      <ZohorShellRouter />
    </ZohorDemoStoreProvider>
  );
}
