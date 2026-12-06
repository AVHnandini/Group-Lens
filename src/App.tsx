/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotionConfig } from 'motion/react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { GroupDetailPage } from './pages/GroupDetailPage';
import { GroupsPage } from './pages/GroupsPage';
import { ImportPage } from './pages/ImportPage';
import { LandingPage } from './pages/LandingPage';
import { SettingsPage } from './pages/SettingsPage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F4F8FF] text-[#172B4D] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-2xl border border-[#DCEBFF] bg-white p-8 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#123B75]">
          Page Not Found
        </h1>
        <p className="text-sm text-[#52647B]">
          The requested route does not exist in GroupLens.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl border border-[#DCEBFF] px-4 py-2 text-xs font-semibold text-[#123B75] hover:border-[#2675E8]"
          >
            Landing Page
          </Link>
          <Link
            to="/dashboard"
            className="rounded-xl bg-[#2675E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B75]"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/groups/:groupId" element={<GroupDetailPage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/import" element={<ImportPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
