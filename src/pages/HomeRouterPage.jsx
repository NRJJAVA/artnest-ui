import ArtistDashboardPage from "./ArtistDashboardPage";
import HomePage from "./HomePage";
import OnboardingPage from "./OnboardingPage";
import ProfilePage from "./ProfilePage";
import { getAuthMeta, getAuthToken, resolveLandingRoute } from "../services/auth";

function HomeRouterPage() {
  const token = getAuthToken();
  if (!token) {
    return <HomePage />;
  }

  const route = resolveLandingRoute(getAuthMeta());
  if (route === "/onboarding") {
    return <OnboardingPage />;
  }
  if (route === "/artist-profile") {
    return <ArtistDashboardPage />;
  }
  return <ProfilePage />;
}

export default HomeRouterPage;
