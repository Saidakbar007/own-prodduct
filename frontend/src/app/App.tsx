import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { I18nProvider, useI18n } from "../i18n";
import { useThemeStore } from "../state/theme";
import { useTelegramReady } from "../hooks/useTelegram";
import { BottomNav } from "../components/BottomNav";
import { TodayScreen } from "../screens/today/TodayScreen";
import "../styles/fonts.css";
import "../styles/tokens.css";
import "./App.css";

// Код-сплиттинг по экранам (Этап 6 BUILD.md): /today — первый экран,
// интерактивен без ожидания сети (eager import), всё остальное — лениво,
// отдельным чанком на файл, подгружается только при переходе на маршрут.
const FocusScreen = lazy(() => import("../screens/today/FocusScreen").then((m) => ({ default: m.FocusScreen })));
const CardsScreen = lazy(() => import("../screens/today/CardsScreen").then((m) => ({ default: m.CardsScreen })));
const CardsDeckScreen = lazy(() => import("../screens/today/CardsDeckScreen").then((m) => ({ default: m.CardsDeckScreen })));
const MethodScreen = lazy(() => import("../screens/today/MethodScreen").then((m) => ({ default: m.MethodScreen })));
const WeekScreen = lazy(() => import("../screens/week/WeekScreen").then((m) => ({ default: m.WeekScreen })));
const WeekSummaryScreen = lazy(() => import("../screens/week/WeekSummaryScreen").then((m) => ({ default: m.WeekSummaryScreen })));
const GoalsScreen = lazy(() => import("../screens/goals/GoalsScreen").then((m) => ({ default: m.GoalsScreen })));
const GoalsSphereScreen = lazy(() => import("../screens/goals/GoalsSphereScreen").then((m) => ({ default: m.GoalsSphereScreen })));
const GoalDetailScreen = lazy(() => import("../screens/goals/GoalDetailScreen").then((m) => ({ default: m.GoalDetailScreen })));
const MeasureScreen = lazy(() => import("../screens/goals/MeasureScreen").then((m) => ({ default: m.MeasureScreen })));
const RevealScreen = lazy(() => import("../screens/goals/RevealScreen").then((m) => ({ default: m.RevealScreen })));
const HabitsScreen = lazy(() => import("../screens/habits/HabitsScreen").then((m) => ({ default: m.HabitsScreen })));
const AddHabitScreen = lazy(() => import("../screens/habits/AddHabitScreen").then((m) => ({ default: m.AddHabitScreen })));
const AddBadHabitScreen = lazy(() => import("../screens/habits/AddBadHabitScreen").then((m) => ({ default: m.AddBadHabitScreen })));
const MeScreen = lazy(() => import("../screens/me/MeScreen").then((m) => ({ default: m.MeScreen })));
const TeamScreen = lazy(() => import("../screens/me/TeamScreen").then((m) => ({ default: m.TeamScreen })));
const SettingsScreen = lazy(() => import("../screens/me/SettingsScreen").then((m) => ({ default: m.SettingsScreen })));
const MethodsScreen = lazy(() => import("../screens/me/MethodsScreen").then((m) => ({ default: m.MethodsScreen })));
const HelpScreen = lazy(() => import("../screens/me/HelpScreen").then((m) => ({ default: m.HelpScreen })));
const UniverseScreen = lazy(() => import("../screens/universe/UniverseScreen").then((m) => ({ default: m.UniverseScreen })));
const SphereScreen = lazy(() => import("../screens/sphere/SphereScreen").then((m) => ({ default: m.SphereScreen })));
const OnboardingWizard = lazy(() => import("../screens/onboarding/OnboardingWizard").then((m) => ({ default: m.OnboardingWizard })));

function TabLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tab-layout">
      <div className="tab-layout__content">{children}</div>
      <BottomNav />
    </div>
  );
}

function RouteFallback() {
  const { t } = useI18n();
  return <div className="app-route-loading">{t("common.loading")}</div>;
}

function AppRoutes() {
  useTelegramReady();
  // Подписка держит провайдер темы живым (data-theme ставится при инициализации стора).
  useThemeStore((s) => s.theme);

  return (
    <Suspense fallback={<RouteFallback />}>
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
    </Suspense>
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
