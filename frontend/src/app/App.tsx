import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { I18nProvider } from "../i18n";
import { useThemeStore } from "../state/theme";
import { useTelegramReady } from "../hooks/useTelegram";
import { BottomNav } from "../components/BottomNav";
import { TodayScreen } from "../screens/today/TodayScreen";
import { WeekScreen } from "../screens/week/WeekScreen";
import { GoalsScreen } from "../screens/goals/GoalsScreen";
import { HabitsScreen } from "../screens/habits/HabitsScreen";
import { MeScreen } from "../screens/me/MeScreen";
import { UniverseScreen } from "../screens/universe/UniverseScreen";
import { SphereScreen } from "../screens/sphere/SphereScreen";
import { OnboardingWizard } from "../screens/onboarding/OnboardingWizard";
import { AddHabitScreen } from "../screens/habits/AddHabitScreen";
import { AddBadHabitScreen } from "../screens/habits/AddBadHabitScreen";
import "../styles/fonts.css";
import "../styles/tokens.css";
import "./App.css";

function TabLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tab-layout">
      <div className="tab-layout__content">{children}</div>
      <BottomNav />
    </div>
  );
}

function AppRoutes() {
  useTelegramReady();
  // Подписка держит провайдер темы живым (data-theme ставится при инициализации стора).
  useThemeStore((s) => s.theme);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/today" replace />} />
      <Route path="/today" element={<TabLayout><TodayScreen /></TabLayout>} />
      <Route path="/week" element={<TabLayout><WeekScreen /></TabLayout>} />
      <Route path="/goals" element={<TabLayout><GoalsScreen /></TabLayout>} />
      <Route path="/habits" element={<TabLayout><HabitsScreen /></TabLayout>} />
      <Route path="/habits/add" element={<AddHabitScreen />} />
      <Route path="/habits/bad/add" element={<AddBadHabitScreen />} />
      <Route path="/me" element={<TabLayout><MeScreen /></TabLayout>} />
      <Route path="/universe" element={<UniverseScreen />} />
      <Route path="/sphere/:sphereId" element={<SphereScreen />} />
      <Route path="/onboarding" element={<OnboardingWizard />} />
    </Routes>
  );
}

export function App() {
  return (
    <I18nProvider>
      <BrowserRouter basename="/app">
        <AppRoutes />
      </BrowserRouter>
    </I18nProvider>
  );
}
