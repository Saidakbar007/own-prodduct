import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { I18nProvider } from "../i18n";
import { useThemeStore } from "../state/theme";
import { useTelegramReady } from "../hooks/useTelegram";
import { BottomNav } from "../components/BottomNav";
import { TodayScreen } from "../screens/today/TodayScreen";
import { FocusScreen } from "../screens/today/FocusScreen";
import { CardsScreen } from "../screens/today/CardsScreen";
import { CardsDeckScreen } from "../screens/today/CardsDeckScreen";
import { MethodScreen } from "../screens/today/MethodScreen";
import { WeekScreen } from "../screens/week/WeekScreen";
import { WeekSummaryScreen } from "../screens/week/WeekSummaryScreen";
import { GoalsScreen } from "../screens/goals/GoalsScreen";
import { GoalsSphereScreen } from "../screens/goals/GoalsSphereScreen";
import { GoalDetailScreen } from "../screens/goals/GoalDetailScreen";
import { MeasureScreen } from "../screens/goals/MeasureScreen";
import { RevealScreen } from "../screens/goals/RevealScreen";
import { HabitsScreen } from "../screens/habits/HabitsScreen";
import { MeScreen } from "../screens/me/MeScreen";
import { TeamScreen } from "../screens/me/TeamScreen";
import { SettingsScreen } from "../screens/me/SettingsScreen";
import { MethodsScreen } from "../screens/me/MethodsScreen";
import { HelpScreen } from "../screens/me/HelpScreen";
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
      <Route path="/focus" element={<FocusScreen />} />
      <Route path="/cards" element={<CardsScreen />} />
      <Route path="/cards/:deckId" element={<CardsDeckScreen />} />
      <Route path="/method" element={<MethodScreen />} />
      <Route path="/week" element={<TabLayout><WeekScreen /></TabLayout>} />
      <Route path="/weeksum" element={<WeekSummaryScreen />} />
      <Route path="/goals" element={<TabLayout><GoalsScreen /></TabLayout>} />
      <Route path="/goals/:sphereId" element={<GoalsSphereScreen />} />
      <Route path="/goal/:seasonId" element={<GoalDetailScreen />} />
      <Route path="/measure" element={<MeasureScreen />} />
      <Route path="/season/:seasonId/reveal" element={<RevealScreen />} />
      <Route path="/habits" element={<TabLayout><HabitsScreen /></TabLayout>} />
      <Route path="/habits/add" element={<AddHabitScreen />} />
      <Route path="/habits/bad/add" element={<AddBadHabitScreen />} />
      <Route path="/me" element={<TabLayout><MeScreen /></TabLayout>} />
      <Route path="/team" element={<TeamScreen />} />
      <Route path="/settings" element={<SettingsScreen />} />
      <Route path="/methods" element={<MethodsScreen />} />
      <Route path="/help" element={<HelpScreen />} />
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
