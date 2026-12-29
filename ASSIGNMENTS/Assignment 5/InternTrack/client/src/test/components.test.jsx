import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ApplicationTimeline } from '../components/ApplicationTimeline';
import { MatchScoreCard } from '../components/MatchScoreCard';
import { OpportunityCard } from '../components/OpportunityCard';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { RegisterPage } from '../pages/RegisterPage';
import { useAuthStore } from '../store/useAuthStore';

describe('InternTrack Frontend Components & Pages', () => {
  it('renders OpportunityCard details and INR stipend', () => {
    render(
      <MemoryRouter>
        <OpportunityCard
          opportunity={{
            _id: 'opp123',
            title: 'React Frontend Intern',
            companyName: 'CloudPulse Labs',
            opportunityType: 'Internship',
            workMode: 'Remote',
            location: 'Remote',
            stipendMonthly: 25000,
            durationMonths: 6,
            minCgpa: 7.0,
            deadline: new Date(Date.now() + 5 * 86400000).toISOString(),
            requiredSkills: ['React', 'Tailwind CSS'],
          }}
          showMatch={false}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('React Frontend Intern')).toBeInTheDocument();
    expect(screen.getByText('CloudPulse Labs')).toBeInTheDocument();
    expect(screen.getByText('₹25,000/mo')).toBeInTheDocument();
  });

  it('renders ApplicationTimeline stages and chronological history', () => {
    render(
      <ApplicationTimeline
        status="Shortlisted"
        statusHistory={[
          { status: 'Applied', note: 'Submitted online', updatedAt: new Date().toISOString() },
          { status: 'Shortlisted', note: 'Passed screening', updatedAt: new Date().toISOString() },
        ]}
      />
    );

    expect(screen.getAllByText('Applied').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Shortlisted').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Passed screening')).toBeInTheDocument();
  });

  it('renders MatchScoreCard breakdown and transparent disclaimer', () => {
    render(
      <MatchScoreCard
        recommendation={{
          matchPercentage: 86,
          matchingSkills: ['React', 'Node.js'],
          missingSkills: ['Docker'],
          scoreBreakdown: {
            skills: { earned: 30, max: 40 },
            role: { earned: 20, max: 20 },
            academic: { earned: 14, max: 15 },
            location: { earned: 10, max: 10 },
            workMode: { earned: 10, max: 10 },
            freshness: { earned: 2, max: 5 },
          },
          disclaimer:
            'Alignment score reflects how closely your profile matches stated role criteria and is not a hiring probability.',
        }}
      />
    );

    expect(screen.getByText('86% Match')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Docker')).toBeInTheDocument();
  });

  it('renders LoginPage and RegisterPage forms cleanly', () => {
    render(
      <MemoryRouter>
        <LoginPage />
        <RegisterPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Student Login')).toBeInTheDocument();
    expect(screen.getByText('Student Registration')).toBeInTheDocument();
  });

  it('redirects unauthenticated users away from ProtectedRoute', () => {
    useAuthStore.setState({ user: null, initialized: true });
    render(
      <MemoryRouter initialEntries={['/student/dashboard']}>
        <Routes>
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute role="student">
                <div>Secret Student Content</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Redirected to Login</div>} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.queryByText('Secret Student Content')).not.toBeInTheDocument();
    expect(screen.getByText('Redirected to Login')).toBeInTheDocument();
  });

  it('renders 404 NotFoundPage with navigation links', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    );
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText('Page Not Found')).toBeInTheDocument();
  });
});
