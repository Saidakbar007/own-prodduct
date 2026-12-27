var __defProp = Object.defineProperty;
var __export = (target, all2) => {
  for (var name in all2)
    __defProp(target, name, { get: all2[name], enumerable: true });
};

// src/client.ts
var client_exports = {};
__export(client_exports, {
  activeWorkout: () => activeWorkout,
  answerProposal: () => answerProposal,
  cancelWorkout: () => cancelWorkout,
  catalog: () => catalog,
  catalogProgram: () => catalogProgram,
  check: () => check,
  finishWorkout: () => finishWorkout,
  goalsView: () => goalsView,
  newClient: () => newClient,
  open: () => open,
  options: () => options,
  postpone: () => postpone,
  programView: () => programView,
  progress: () => progress,
  saveBodyWeight: () => saveBodyWeight,
  saveGoals: () => saveGoals,
  saveLogs: () => saveLogs,
  saveProfile: () => saveProfile,
  startProgram: () => startProgram,
  startWorkout: () => startWorkout,
  swapExercise: () => swapExercise,
  swapList: () => swapList,
  tryGoal: () => tryGoal
});

// data/exercises.json
var exercises_default = [
  { id: "squat", name: "Приседания со штангой", slot: "squat", places: ["gym"], equip: [["barbell", "rack"]], load: "barbell", unit: "rep", weighted: true, lo: 5, hi: 10, main: ["quadriceps", "gluteal"], help: ["lower-back"], avoid: ["lower_back", "knee", "hip"], level: "novice", skill: 2, minAge: 16, maxAge: null, axial: true, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гриф на верху спины, стопы на ширине плеч, носки слегка наружу.", cues: ["Стопы на ширине плеч, носки слегка наружу", "Таз назад и вниз, колени идут по линии носков", "Поднимайся грудью и тазом одновременно"], mistake: "Поясница округляется внизу. Остановись чуть выше этой точки.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "leg_press", name: "Жим ногами", slot: "squat", places: ["gym"], equip: [["leg_press"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["quadriceps", "gluteal"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Таз и поясница прижаты, стопы на середине платформы на ширине плеч.", cues: ["Поясница и таз прижаты к спинке", "Опускай 3 секунды до глубины без боли", "Колени не выключай до упора"], mistake: "Таз отрывается от спинки внизу.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "goblet", name: "Присед с гантелью у груди", slot: "squat", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["quadriceps", "gluteal"], help: ["abs"], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Держи гантель вертикально у груди, стопы чуть шире плеч.", cues: ["Вес вплотную к груди", "Садись между коленей, пятки на полу", "Вверх ровно, без рывка"], mistake: "Пятки отрываются от пола.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "bulgarian", name: "Болгарский присед", slot: "squat", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["quadriceps", "gluteal"], help: ["hamstring"], avoid: ["knee"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Подъём задней стопы на скамье, передняя нога на длинный шаг впереди.", cues: ["Задняя стопа на скамье или стуле, вес на передней ноге", "Опускайся вниз, а не вперёд", "Начни со слабой ноги"], mistake: "Колено заваливается внутрь.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "bw_squat", name: "Присед с весом тела", slot: "squat", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["quadriceps", "gluteal"], help: [], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "split_bw", start: "Стопы на ширине плеч, руки вытянуты вперёд.", cues: ["Вниз 4 секунды, внизу пауза", "Вся стопа на полу", "Держи корпус ровно"], mistake: "Падаешь вниз вместо контроля.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "split_bw", name: "Сплит-присед с весом тела", slot: "squat", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 20, main: ["quadriceps", "gluteal"], help: ["hamstring"], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "bw_squat", harder: "shrimp", start: "Одна нога впереди, другая сзади на носке, корпус ровный.", cues: ["Длинный шаг, корпус вертикально", "Заднее колено почти касается пола", "Повторы считай на каждую ногу"], mistake: "Толкаешься задней ногой.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "shrimp", name: "Присед на одной ноге к опоре", slot: "squat", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 15, main: ["quadriceps", "gluteal"], help: ["hamstring"], avoid: ["knee", "hip"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "split_bw", harder: "", start: "Встань на одну ногу спиной к стулу, вторая вытянута вперёд.", cues: ["Садись на стул или край кровати", "Опускайся 3 секунды без падения", "Другая нога вытянута вперёд"], mistake: "Плюхаешься на опору.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "wall_sit", name: "Полуприсед у стены", slot: "squat", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 60, main: ["quadriceps"], help: ["gluteal"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Спина на стене, стопы в шаге от неё.", cues: ["Спина прижата к стене", "Угол в коленях такой, при котором нет боли", "Дыши ровно"], mistake: "Упираешься руками в бёдра.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "lunge_db", name: "Выпады назад с гантелями", slot: "lunge", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["quadriceps", "gluteal"], help: ["hamstring"], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гантели по бокам, стопы на ширине таза.", cues: ["Шаг назад, вес на передней пятке", "Корпус чуть наклонён", "Повторы на каждую ногу"], mistake: "Слишком короткий шаг.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "stepup_bw", name: "Зашагивания на опору", slot: "lunge", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 20, main: ["quadriceps", "gluteal"], help: [], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Встань перед устойчивой ступенью или стулом высотой до колена.", cues: ["Вся стопа на опоре", "Поднимайся рабочей ногой, без толчка второй", "Опускайся медленно"], mistake: "Отталкиваешься от пола.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "leg_ext", name: "Разгибание ног", slot: "leg_ext", places: ["gym"], equip: [["leg_machines"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["quadriceps"], help: [], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Спина прижата, валик на нижней части голени.", cues: ["Ось тренажёра напротив колена", "Вверху пауза 1 секунда", "Вниз 3 секунды"], mistake: "Бросаешь вес вниз.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "trap_dl", name: "Становая с трэп-грифом", slot: "hinge", places: ["gym"], equip: [["trap_bar"]], load: "barbell", unit: "rep", weighted: true, lo: 5, hi: 10, main: ["gluteal", "hamstring"], help: ["quadriceps", "upper-back", "trapezius", "lower-back"], avoid: ["lower_back"], level: "novice", skill: 2, minAge: 16, maxAge: null, axial: true, impact: false, rare: false, need: "", easier: "", harder: "", start: "Встань в центр трэп-грифа, ручки по бокам, таз отведён назад.", cues: ["Ручки по центру стопы", "Спина жёсткая, грудь вперёд", "Вставай, отталкивая пол"], mistake: "Таз взлетает первым.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "deadlift", name: "Становая тяга", slot: "hinge", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 5, hi: 10, main: ["hamstring", "gluteal"], help: ["lower-back", "upper-back", "trapezius", "forearm"], avoid: ["lower_back", "hip"], level: "novice", skill: 2, minAge: 16, maxAge: null, axial: true, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гриф над серединой стопы, хват чуть шире ног, спина прямая.", cues: ["Гриф над серединой стопы", "Напряги спину до отрыва", "Гриф скользит вдоль ног"], mistake: "Рывок с пола и круглая поясница.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "rdl", name: "Румынская тяга", slot: "hinge", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 6, hi: 12, main: ["hamstring", "gluteal"], help: ["lower-back"], avoid: ["lower_back"], level: "novice", skill: 2, minAge: 16, maxAge: null, axial: true, impact: false, rare: false, need: "", easier: "", harder: "", start: "Штанга у бёдер на прямых руках, стопы на ширине таза.", cues: ["Колени мягкие, таз уходит назад", "Гриф касается бёдер", "Вниз до натяжения, а не до пола"], mistake: "Округляешь спину ради глубины.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "db_rdl", name: "Румынская тяга с гантелями", slot: "hinge", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["hamstring", "gluteal"], help: ["lower-back"], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гантели перед бёдрами, стопы на ширине таза.", cues: ["Гантели вдоль бёдер", "Таз назад, спина длинная", "Поднимайся за счёт ягодиц"], mistake: "Приседаешь вместо наклона.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "hyper", name: "Гиперэкстензия", slot: "hinge", places: ["gym"], equip: [["back_ext"]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 20, main: ["hamstring", "gluteal"], help: ["lower-back"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Подушка чуть ниже тазовых костей, стопы закреплены.", cues: ["Опора ниже тазовых костей", "Поднимайся до прямой линии", "Не переразгибай спину"], mistake: "Раскачиваешься.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pull_through", name: "Протяжка блока между ног", slot: "hinge", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["gluteal", "hamstring"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Спиной к нижнему блоку, канат между ног, сделай шаг вперёд.", cues: ["Встань спиной к блоку, канат между ног", "Таз назад, затем вперёд", "Сожми ягодицы вверху"], mistake: "Тянешь руками.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "band_rdl", name: "Тяга резинки в наклоне тазом", slot: "hinge", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["hamstring", "gluteal"], help: ["lower-back"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Стань на середину резинки, концы в руках.", cues: ["Стоишь на резинке, концы в руках", "Таз назад, спина прямая", "Вверху сожми ягодицы"], mistake: "Сгибаешь спину.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "bridge", name: "Ягодичный мост", slot: "hinge", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["gluteal"], help: ["hamstring"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "bridge1", start: "Лёжа на спине, колени согнуты, стопы на полу.", cues: ["Пятки близко к тазу", "Поднимай таз ягодицами, рёбра вниз", "Вверху пауза 2 секунды"], mistake: "Прогибаешься в пояснице.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "bridge1", name: "Мост на одной ноге", slot: "hinge", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["gluteal", "hamstring"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "bridge", harder: "slide_curl", start: "Лёжа на спине, одна стопа на полу, вторая нога поднята.", cues: ["Таз ровный, не заваливается", "Дави пяткой в пол", "Повторы на каждую ногу"], mistake: "Толкаешься носком.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "slide_curl", name: "Сгибание ног лёжа на полотенце", slot: "hinge", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["hamstring", "gluteal"], help: [], avoid: [], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "bridge1", harder: "", start: "Лёжа на спине на гладком полу, пятки на полотенце, таз поднят.", cues: ["Пятки на полотенце, таз поднят", "Медленно выпрями ноги", "Подтяни пятки обратно, не опуская таз"], mistake: "Таз падает.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "leg_curl", name: "Сгибание ног в тренажёре", slot: "ham", places: ["gym"], equip: [["leg_machines"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["hamstring"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа на животе, колени за краем подушки.", cues: ["Валик чуть выше пяток", "Сгибай до конца", "Возвращай 3 секунды"], mistake: "Отрываешь таз.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "db_leg_curl", name: "Мост на одной ноге с паузой", slot: "ham", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["hamstring", "gluteal"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа на спине, одна стопа дальше от таза, вторая нога поднята.", cues: ["Пятка дальше от таза", "Пауза вверху 2 секунды", "Повторы на каждую ногу"], mistake: "Перекос таза.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "hip_thrust", name: "Ягодичный мост со штангой", slot: "glute", places: ["gym"], equip: [["barbell", "bench"]], load: "barbell", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["gluteal"], help: ["hamstring"], avoid: [], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лопатки на краю скамьи, гриф с накладкой на складке бёдер.", cues: ["Лопатки на краю скамьи", "Подбородок к груди, рёбра вниз", "Вверху голени вертикально"], mistake: "Прогиб в пояснице вместо работы ягодиц.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "db_thrust", name: "Ягодичный мост с гантелью", slot: "glute", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 10, hi: 20, main: ["gluteal"], help: ["hamstring"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лопатки на скамье или диване, гантель на бёдрах.", cues: ["Гантель на бёдрах, придерживай руками", "Вверху пауза 1 секунда", "Дави пятками"], mistake: "Толкаешь поясницей.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "kick_cable", name: "Отведение ноги назад в кроссовере", slot: "glute", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 20, main: ["gluteal"], help: ["hamstring"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лицом к нижнему блоку, манжета на лодыжке.", cues: ["Манжета на лодыжке, руки держат стойку", "Отводи ногу ягодицей, таз ровный", "Повторы на каждую ногу"], mistake: "Прогибаешься в пояснице ради высоты.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "frog", name: "Мост с разведением коленей", slot: "glute", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 15, hi: 30, main: ["gluteal"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа на спине, подошвы вместе, колени в стороны.", cues: ["Подошвы вместе, колени в стороны", "Поднимай таз коротко и мощно", "Держи ягодицы напряжёнными"], mistake: "Слишком быстрый темп.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "bench", name: "Жим штанги лёжа", slot: "hpress", places: ["gym"], equip: [["barbell", "bench", "rack"]], load: "barbell", unit: "rep", weighted: true, lo: 5, hi: 10, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: ["shoulder"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа, глаза под грифом, стопы на полу, лопатки сведены.", cues: ["Лопатки сведены и опущены", "Локти под углом 45–60°", "Лёгкая пауза у груди"], mistake: "Отбиваешь гриф от груди. Без страховки ставь упоры.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "db_bench", name: "Жим гантелей лёжа", slot: "hpress", places: ["gym"], equip: [["dumbbells", "bench"]], load: "pair", unit: "rep", weighted: true, lo: 6, hi: 12, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа, гантели над грудью, стопы на полу.", cues: ["Гантели по линии середины груди", "Опускай до комфортной глубины", "Своди вверх без удара"], mistake: "Локти разведены на 90°.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "press_machine", name: "Жим от груди в тренажёре", slot: "hpress", places: ["gym"], equip: [["press_machine"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Сиденье так, чтобы ручки были на середине груди.", cues: ["Ручки на уровне середины груди", "Спина прижата", "Возвращай 3 секунды"], mistake: "Плечи уходят к ушам.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "cable_press", name: "Жим в кроссовере стоя", slot: "hpress", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["chest"], help: ["triceps", "front-deltoids", "abs"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Спиной к стойкам, ручки у груди, одна нога впереди.", cues: ["Блоки на уровне груди, одна нога впереди", "Жми вперёд и чуть внутрь", "Рёбра вниз, корпус не качается"], mistake: "Тросы утягивают тебя назад. Сделай шаг шире или сними вес.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "dips", name: "Отжимания на брусьях", slot: "hpress", places: ["gym", "outdoor"], equip: [["dip_bars"]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 12, main: ["chest", "triceps"], help: ["front-deltoids"], avoid: ["shoulder", "elbow"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "pushup", harder: "", start: "Упор на прямых руках, плечи опущены.", cues: ["Корпус чуть наклонён вперёд", "Вниз до параллели плеча с полом", "Без раскачки"], mistake: "Проваливаешься слишком глубоко.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "floor_press", name: "Жим гантелей с пола", slot: "hpress", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа на полу, колени согнуты, гантели над грудью.", cues: ["Колени согнуты, спина на полу", "Локти мягко касаются пола", "Пауза и жим вверх"], mistake: "Локти ударяются о пол.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "incline_pushup", name: "Отжимания от опоры", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "pushup", start: "Ладони на устойчивом столе, диване или скамье, тело прямое.", cues: ["Руки на столе или диване", "Тело как доска", "Грудь к опоре"], mistake: "Таз провисает.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pushup", name: "Отжимания от пола", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 20, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: ["wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "incline_pushup", harder: "pushup_feet", start: "Упор лёжа, ладони чуть шире плеч, тело прямое.", cues: ["Ладони чуть шире плеч", "Локти под 45°", "Грудь почти касается пола"], mistake: "Работаешь в половину амплитуды.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pushup_feet", name: "Отжимания, ноги на опоре", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 20, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: ["wrist", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "pushup", harder: "archer", start: "Стопы на стуле, ладони на полу чуть шире плеч.", cues: ["Стопы на стуле или диване", "Пресс напряжён", "Опускайся 3 секунды"], mistake: "Прогиб в пояснице.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "archer", name: "Отжимания с переносом веса", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 4, hi: 12, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: ["wrist", "shoulder", "elbow"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "pushup_feet", harder: "", start: "Упор лёжа, ладони вдвое шире плеч.", cues: ["Руки широко, вес уходит на одну", "Вторая рука почти прямая", "Повторы на каждую сторону"], mistake: "Разворачиваешь корпус.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "incline_db", name: "Жим гантелей на наклонной", slot: "ipress", places: ["gym"], equip: [["dumbbells", "bench"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["chest", "front-deltoids"], help: ["triceps"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Спинка под 30°, гантели над верхом груди.", cues: ["Наклон скамьи около 30°", "Гантели к верху груди", "Вверх и чуть внутрь"], mistake: "Слишком крутой наклон.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "incline_bb", name: "Жим штанги на наклонной", slot: "ipress", places: ["gym"], equip: [["barbell", "bench", "rack"]], load: "barbell", unit: "rep", weighted: true, lo: 6, hi: 10, main: ["chest", "front-deltoids"], help: ["triceps"], avoid: ["shoulder"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Спинка под 30°, глаза под грифом.", cues: ["Наклон около 30°", "Гриф к верху груди", "Лопатки сведены"], mistake: "Таз отрывается от скамьи.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "fly_cable", name: "Сведение рук в кроссовере", slot: "fly", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["chest"], help: [], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Встань между блоками, ручки чуть выше плеч, шаг вперёд.", cues: ["Блоки выше плеч, шаг вперёд, корпус устойчив", "Локти слегка согнуты, своди руки по дуге", "Возвращай до мягкого растяжения груди"], mistake: "Превращаешь в жим.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "fly_db", name: "Разведение гантелей лёжа", slot: "fly", places: ["gym"], equip: [["dumbbells", "bench"]], load: "pair", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["chest"], help: [], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа, гантели над грудью, ладони друг к другу.", cues: ["Лёгкий вес", "Опускай по дуге до мягкого растяжения", "Своди грудью"], mistake: "Слишком глубоко и тяжело.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "press", name: "Жим штанги стоя", slot: "vpress", places: ["gym"], equip: [["barbell", "rack"]], load: "barbell", unit: "rep", weighted: true, lo: 5, hi: 10, main: ["front-deltoids"], help: ["triceps", "trapezius"], avoid: ["shoulder", "lower_back", "neck"], level: "novice", skill: 2, minAge: 16, maxAge: null, axial: true, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гриф у ключиц, хват чуть шире плеч, стопы на ширине таза.", cues: ["Гриф у ключиц, предплечья вертикально", "Напряги ягодицы и пресс", "Голова проходит вперёд под гриф"], mistake: "Отклоняешься назад.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "db_press", name: "Жим гантелей сидя", slot: "vpress", places: ["gym"], equip: [["dumbbells", "bench"]], load: "pair", unit: "rep", weighted: true, lo: 6, hi: 12, main: ["front-deltoids"], help: ["triceps"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Спинка почти вертикально, гантели у плеч.", cues: ["Спина опирается на спинку", "Локти чуть впереди корпуса", "Вверх без удара гантелей"], mistake: "Прогиб в пояснице.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "press_one", name: "Жим одной рукой, нейтральный хват", slot: "vpress", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["front-deltoids"], help: ["triceps", "obliques"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гантель у плеча, ладонь к голове, свободная рука на опоре.", cues: ["Ладонь смотрит на голову", "Свободная рука держит опору", "Амплитуда без боли"], mistake: "Наклоняешься в сторону.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "shoulder_machine", name: "Жим вверх в тренажёре", slot: "vpress", places: ["gym"], equip: [["press_machine"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["front-deltoids"], help: ["triceps"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Сиденье так, чтобы ручки были на уровне плеч.", cues: ["Ручки на уровне плеч", "Спина прижата", "Не выключай локти"], mistake: "Начинаешь слишком низко.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "band_press", name: "Жим резинки вверх", slot: "vpress", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 10, hi: 20, main: ["front-deltoids"], help: ["triceps"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Стань на резинку, концы у плеч.", cues: ["Стоишь на резинке", "Пресс напряжён", "Опускай медленно"], mistake: "Прогибаешься назад.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pike", name: "Отжимания уголком", slot: "vpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 15, main: ["front-deltoids"], help: ["triceps"], avoid: ["shoulder", "wrist", "neck"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Упор лёжа, подведи стопы ближе, таз вверх.", cues: ["Таз высоко, тело буквой Л", "Макушка идёт между ладонями", "Локти назад под 45°"], mistake: "Превращаешь в обычные отжимания.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "wall_slide", name: "Скольжение руками по стене", slot: "vpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 20, main: ["front-deltoids"], help: ["back-deltoids", "trapezius"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лицом к стене, предплечья на ней.", cues: ["Предплечья прижаты к стене", "Поднимай руки до уровня без боли", "Лопатки двигаются плавно"], mistake: "Поднимаешь плечи к ушам.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "row_machine", name: "Тяга с опорой грудью", slot: "hpull", places: ["gym"], equip: [["row_machine"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["upper-back"], help: ["biceps", "back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Грудь на подушке, руки вытянуты к ручкам.", cues: ["Грудь не отрывается от опоры", "Тяни локтями назад", "Сведи лопатки на 1 секунду"], mistake: "Помогаешь корпусом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "cable_row", name: "Тяга нижнего блока", slot: "hpull", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["upper-back"], help: ["biceps", "back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Сидя, колени мягкие, спина прямая, руки вытянуты.", cues: ["Корпус почти неподвижен", "Рукоять к низу живота", "Возвращай с растяжением"], mistake: "Раскачиваешься.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "cable_row_one", name: "Тяга нижнего блока одной рукой", slot: "hpull", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["upper-back"], help: ["biceps", "back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Сидя, ручка в одной руке, вторая на бедре.", cues: ["Дай лопатке уйти вперёд", "Тяни локоть к тазу", "Повторы на каждую руку"], mistake: "Разворачиваешь корпус вместо тяги.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "cable_row_kneel", name: "Тяга блока к поясу на коленях", slot: "hpull", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["upper-back"], help: ["biceps", "back-deltoids", "abs"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "На коленях лицом к блоку, руки вытянуты.", cues: ["Колени на мягком, корпус ровный", "Тяни рукоять к животу", "Пауза со сведёнными лопатками"], mistake: "Отклоняешься назад.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "db_row", name: "Тяга гантели с опорой", slot: "hpull", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["upper-back"], help: ["biceps", "back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Колено и рука на скамье, вторая рука с гантелью свисает.", cues: ["Рука и колено на опоре", "Локоть вдоль корпуса к тазу", "Повторы на каждую руку"], mistake: "Разворачиваешь корпус.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "bb_row", name: "Тяга штанги в наклоне", slot: "hpull", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 6, hi: 10, main: ["upper-back"], help: ["biceps", "back-deltoids", "lower-back"], avoid: ["lower_back"], level: "novice", skill: 2, minAge: 16, maxAge: null, axial: true, impact: false, rare: false, need: "", easier: "", harder: "", start: "Наклон около 45°, штанга на прямых руках, колени мягкие.", cues: ["Наклон около 45°, спина прямая", "Гриф к низу живота", "Опускай под контролем"], mistake: "Встаёшь с каждым повтором.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "band_row", name: "Тяга резинки к поясу", slot: "hpull", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 20, main: ["upper-back"], help: ["biceps", "back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Закрепи резинку за устойчивую опору, отойди до натяжения.", cues: ["Закрепи резинку на уровне живота", "Локти вдоль корпуса", "Пауза со сведёнными лопатками"], mistake: "Тянешь одними руками.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "inv_row", name: "Горизонтальные подтягивания", slot: "hpull", places: ["gym", "outdoor"], equip: [["low_bar"]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["upper-back"], help: ["biceps", "back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "inv_row_feet", start: "Вис под низкой перекладиной, пятки на полу, тело прямое.", cues: ["Тело прямое, пятки на полу", "Грудь к перекладине", "Проще: согни колени"], mistake: "Таз провисает.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "inv_row_feet", name: "Горизонтальные подтягивания, ноги на опоре", slot: "hpull", places: ["gym", "outdoor"], equip: [["low_bar"]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["upper-back"], help: ["biceps", "back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "inv_row", harder: "", start: "Вис под низкой перекладиной, стопы на скамье.", cues: ["Стопы на уровне перекладины", "Грудь к перекладине", "Пауза вверху"], mistake: "Рывки корпусом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "prone_row", name: "Тяга локтей лёжа на животе", slot: "hpull", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["upper-back", "back-deltoids"], help: ["trapezius"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа на животе, руки вытянуты вперёд.", cues: ["Лёжа на животе, грудь чуть поднята", "Тяни локти к тазу", "Сведи лопатки на 2 секунды"], mistake: "Задираешь голову.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "pullup", name: "Подтягивания", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 12, main: ["upper-back"], help: ["biceps", "forearm"], avoid: ["shoulder", "elbow"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "neg_pullup", harder: "", start: "Вис, хват чуть шире плеч, ладони от себя.", cues: ["Начинай движение лопатками", "Локти к карманам", "Опускайся до почти прямых рук"], mistake: "Раскачка и половина амплитуды.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pulldown", name: "Тяга верхнего блока к груди", slot: "vpull", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["upper-back"], help: ["biceps"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Бёдра под валиками, хват чуть шире плеч, руки вытянуты.", cues: ["Тяни к верху груди", "Локти вниз, а не назад", "Вверху растяни спину"], mistake: "Тянешь за голову.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pulldown_close", name: "Тяга верхнего блока узким хватом", slot: "vpull", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["upper-back"], help: ["biceps"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Бёдра под валиками, узкая рукоять в вытянутых руках.", cues: ["Ладони смотрят друг на друга", "Тяни рукоять к верху груди", "Вверху дай лопаткам подняться"], mistake: "Откидываешься назад и тянешь весом тела.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pulldown_rev", name: "Тяга верхнего блока обратным хватом", slot: "vpull", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["upper-back", "biceps"], help: [], avoid: ["elbow", "wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Бёдра под валиками, ладони к себе на ширине плеч.", cues: ["Ладони к себе, хват на ширине плеч", "Локти вниз вдоль корпуса", "Опускай вес 2–3 секунды"], mistake: "Сгибаешь кисти.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pulldown_one", name: "Тяга верхнего блока одной рукой", slot: "vpull", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["upper-back"], help: ["biceps"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Сидя, ручка в одной вытянутой руке.", cues: ["Вверху полностью вытяни руку", "Локоть к карману", "Повторы на каждую руку"], mistake: "Наклоняешься в сторону.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "straight_pull", name: "Тяга прямыми руками на верхнем блоке", slot: "vpull", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["upper-back"], help: ["triceps", "abs"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лицом к верхнему блоку, шаг назад, руки вытянуты.", cues: ["Лёгкий наклон вперёд, локти почти прямые", "Веди рукоять по дуге к бёдрам", "Вверху почувствуй растяжение спины"], mistake: "Сгибаешь локти и делаешь работу трицепсом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "neg_pullup", name: "Негативные подтягивания", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 3, hi: 8, main: ["upper-back"], help: ["biceps", "forearm"], avoid: ["shoulder", "elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "pullup", start: "Встань на опору, подбородок над перекладиной.", cues: ["Запрыгни или встань на опору", "Опускайся 5 секунд", "Каждый повтор отдельно"], mistake: "Срываешься вниз.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "band_pulldown", name: "Тяга резинки сверху", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 20, main: ["upper-back"], help: ["biceps"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Резинка закреплена высоко, руки вытянуты вверх.", cues: ["Закрепи резинку высоко", "Тяни локти к рёбрам", "Возвращай медленно"], mistake: "Наклоняешься всем телом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "pullover", name: "Пуловер с гантелью", slot: "vpull", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["upper-back"], help: ["chest", "triceps"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа, гантель двумя руками над грудью.", cues: ["Лёжа на скамье или полу", "Локти слегка согнуты", "Опускай за голову до мягкого растяжения"], mistake: "Прогибаешь поясницу.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "snow_angel", name: "Обратные «ангелы» лёжа", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 20, main: ["upper-back", "back-deltoids"], help: ["trapezius"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа на животе, руки вдоль тела над полом.", cues: ["Лёжа на животе, руки над полом", "Веди руки от бёдер к голове", "Лопатки вниз"], mistake: "Машешь по инерции.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "lat_raise", name: "Махи гантелями в стороны", slot: "lat_raise", places: ["gym", "home"], equip: [["dumbbells"]], load: "pair", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["front-deltoids"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гантели по бокам, корпус чуть наклонён вперёд.", cues: ["Лёгкий вес, локти мягкие", "Поднимай до уровня плеч", "Вниз 3 секунды"], mistake: "Раскачиваешь корпус.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "lat_raise_cable", name: "Мах в сторону на нижнем блоке", slot: "lat_raise", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["front-deltoids"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Боком к нижнему блоку, ручка в дальней руке.", cues: ["Блок внизу, рука перед телом", "До уровня плеча", "Повторы на каждую руку"], mistake: "Поднимаешь плечо к уху.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "lat_raise_band", name: "Махи с резинкой", slot: "lat_raise", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["front-deltoids"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Стань на резинку, концы в руках у бёдер.", cues: ["Стоишь на резинке", "До уровня плеч", "Опускай медленно"], mistake: "Рывок в начале.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "face_pull", name: "Тяга каната к лицу", slot: "rear", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["back-deltoids"], help: ["trapezius"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Канат на уровне лица, руки вытянуты, шаг назад.", cues: ["Канат на уровне лица", "Тяни, разводя кисти", "Пауза 1 секунда"], mistake: "Слишком большой вес.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "cable_rear", name: "Разведение рук в кроссовере крест-накрест", slot: "rear", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["back-deltoids"], help: ["trapezius", "upper-back"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Между блоками, тросы крест-накрест, руки перед грудью.", cues: ["Возьми левый трос правой рукой, правый левой", "Разводи руки на уровне плеч", "Локти чуть согнуты, плечи опущены"], mistake: "Тянешь лопатками, а не плечами.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "rear_fly", name: "Махи в наклоне", slot: "rear", places: ["gym", "home"], equip: [["dumbbells"]], load: "pair", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["back-deltoids"], help: ["trapezius"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Наклон с прямой спиной, гантели свисают.", cues: ["Корпус наклонён, спина прямая", "Локти в стороны", "Без рывка"], mistake: "Поднимаешь корпус.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "curl_bb", name: "Подъём штанги на бицепс", slot: "biceps", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["biceps"], help: ["forearm"], avoid: ["elbow", "wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Штанга в опущенных руках, хват на ширине плеч.", cues: ["Локти прижаты", "Без раскачки", "Вниз 3 секунды"], mistake: "Помогаешь спиной.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "curl_db", name: "Подъём гантелей на бицепс", slot: "biceps", places: ["gym", "home"], equip: [["dumbbells"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["biceps"], help: ["forearm"], avoid: ["elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гантели по бокам, корпус ровный.", cues: ["Локти неподвижны", "Разворачивай ладонь вверх", "Полностью выпрямляй руки"], mistake: "Выводишь локти вперёд.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "curl_cable", name: "Сгибание рук на блоке", slot: "biceps", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["biceps"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лицом к нижнему блоку, рукоять в опущенных руках.", cues: ["Локти у корпуса", "Пауза вверху", "Опускай медленно"], mistake: "Отклоняешься назад.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "curl_hammer_cable", name: "Молотковое сгибание с канатом", slot: "biceps", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["biceps"], help: ["forearm"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лицом к нижнему блоку, канат в опущенных руках.", cues: ["Ладони смотрят друг на друга", "Локти прижаты к бокам", "Внизу полностью выпрями руки"], mistake: "Помогаешь корпусом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "curl_band", name: "Сгибание рук с резинкой", slot: "biceps", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 20, main: ["biceps"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Стань на резинку, концы в руках.", cues: ["Стоишь на резинке", "Локти у корпуса", "Медленно вниз"], mistake: "Рывки.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "chin_iso", name: "Сгибание рук с полотенцем и ногой", slot: "biceps", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 20, main: ["biceps"], help: ["forearm"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Стоя или сидя, полотенце под стопой, концы в руках.", cues: ["Полотенце под стопой, концы в руках", "Сопротивляйся ногой", "3 секунды вверх и вниз"], mistake: "Слишком слабое сопротивление.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "pushdown", name: "Разгибание рук на блоке", slot: "triceps", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["triceps"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лицом к верхнему блоку, локти прижаты, предплечья горизонтально.", cues: ["Локти прижаты", "Выпрями руки до конца", "Возвращай до прямого угла"], mistake: "Двигаются плечи.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "tri_over_cable", name: "Разгибание с канатом из-за головы", slot: "triceps", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["triceps"], help: ["abs"], avoid: ["shoulder", "elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Спиной к блоку, канат за головой, локти вперёд.", cues: ["Спиной к блоку, одна нога впереди", "Локти смотрят вперёд и не двигаются", "За головой дай трицепсу растянуться"], mistake: "Разводишь локти в стороны.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pushdown_one", name: "Разгибание одной рукой на блоке", slot: "triceps", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["triceps"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лицом к верхнему блоку, ручка в одной руке.", cues: ["Локоть прижат к боку", "Выпрями руку до конца", "Повторы на каждую руку"], mistake: "Плечо уходит вперёд.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "tri_kick_cable", name: "Отведение руки назад на блоке", slot: "triceps", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["triceps"], help: ["back-deltoids"], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Наклон, трос в руке, плечо вдоль корпуса.", cues: ["Наклон с прямой спиной, плечо вдоль корпуса", "Выпрями руку назад, пауза 1 секунда", "Лёгкий вес, на каждую руку"], mistake: "Машешь всей рукой.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "tri_db", name: "Разгибание с гантелью из-за головы", slot: "triceps", places: ["gym", "home"], equip: [["dumbbells"]], load: "single", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["triceps"], help: [], avoid: ["elbow", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гантель двумя руками над головой.", cues: ["Держи гантель двумя руками", "Локти смотрят вперёд", "Опускай до растяжения"], mistake: "Разводишь локти.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "tri_band", name: "Разгибание с резинкой", slot: "triceps", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 20, main: ["triceps"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Резинка закреплена сверху, локти прижаты.", cues: ["Закрепи резинку сверху", "Локти неподвижны", "Выпрямляй до конца"], mistake: "Помогаешь корпусом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "close_pushup", name: "Узкие отжимания от опоры", slot: "triceps", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 20, main: ["triceps"], help: ["chest"], avoid: ["elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Ладони на ширине плеч на столе или скамье, тело прямое.", cues: ["Ладони на ширине плеч на столе", "Локти вдоль корпуса", "Тело прямое"], mistake: "Локти в стороны.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "calf_machine", name: "Подъём на носки в тренажёре", slot: "calf", places: ["gym"], equip: [["calf_machine"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 20, main: ["calves"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Плечи под подушками, носки на краю платформы.", cues: ["Внизу растяжение 1 секунда", "Вверху пауза", "Колени почти прямые"], mistake: "Пружинишь.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "calf_press", name: "Подъём на носки в жиме ногами", slot: "calf", places: ["gym"], equip: [["leg_press"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 20, main: ["calves"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Носки на нижнем краю платформы, колени мягкие.", cues: ["Носки на краю платформы", "Колени мягкие", "Полная амплитуда"], mistake: "Сгибаешь колени.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "calf_one", name: "Подъём на носок одной ноги", slot: "calf", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 25, main: ["calves"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Носок одной ноги на ступеньке, рука на опоре.", cues: ["Стой на ступеньке", "Пауза внизу и вверху", "Повторы на каждую ногу"], mistake: "Короткая амплитуда.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "crunch_cable", name: "Скручивания на блоке", slot: "abs", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["abs"], help: ["obliques"], avoid: ["neck"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "На коленях лицом к блоку, канат у головы.", cues: ["На коленях, канат у головы", "Скручивай рёбра к тазу", "Таз неподвижен"], mistake: "Тянешь руками.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "leg_raise", name: "Подъём коленей в висе", slot: "abs", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["abs"], help: ["obliques"], avoid: ["shoulder"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Вис, плечи активны.", cues: ["Подкручивай таз", "Без раскачки", "Опускай медленно"], mistake: "Машешь ногами.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "dead_bug", name: "«Мёртвый жук»", slot: "abs", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 16, main: ["abs"], help: ["obliques"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа на спине, руки вверх, колени над тазом.", cues: ["Поясница прижата к полу", "Опускай противоположные руку и ногу", "Выдох на движении"], mistake: "Поясница отрывается.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "plank", name: "Планка", slot: "abs", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 60, main: ["abs"], help: ["obliques"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Локти под плечами, тело прямой линией.", cues: ["Таз подкручен", "Ягодицы напряжены", "Дыши ровно"], mistake: "Провисает поясница.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "side_plank", name: "Боковая планка", slot: "side", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 15, hi: 45, main: ["obliques"], help: ["abs"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа на боку, локоть под плечом, стопы вместе.", cues: ["Локоть под плечом", "Тело прямой линией", "По времени на каждую сторону"], mistake: "Таз опускается.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "pallof", name: "Жим Паллофа на блоке", slot: "side", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["obliques", "abs"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Боком к блоку, рукоять двумя руками у груди.", cues: ["Встань боком к блоку, рукоять у груди", "Выпрями руки вперёд и держи 2 секунды", "Не дай тросу развернуть корпус"], mistake: "Таз и плечи поворачиваются к блоку.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "side_bend", name: "Наклоны с гантелью", slot: "side", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["obliques"], help: [], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гантель в одной руке, корпус ровный.", cues: ["Гантель в одной руке", "Наклон строго вбок", "На каждую сторону"], mistake: "Наклоняешься вперёд.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "bird_dog", name: "«Птица-собака»", slot: "side", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 15, main: ["obliques", "lower-back"], help: ["gluteal"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "На четвереньках, ладони под плечами, колени под тазом.", cues: ["На четвереньках, спина ровная", "Вытяни руку и противоположную ногу", "Пауза 2 секунды"], mistake: "Прогиб в спине.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "rot_cable", name: "Наружная ротация плеча на блоке", slot: "rotator", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["back-deltoids"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Боком к блоку, ручка в дальней руке, локоть согнут под 90°.", cues: ["Локоть прижат к боку", "Поворачивай предплечье наружу", "Очень лёгкий вес"], mistake: "Отрываешь локоть.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "rot_db", name: "Наружная ротация лёжа с гантелью", slot: "rotator", places: ["gym", "home"], equip: [["dumbbells"]], load: "single", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["back-deltoids"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Лёжа на боку, локоть на рёбрах, гантель у живота.", cues: ["Лёжа на боку, локоть на ребре", "Поднимай предплечье", "Очень лёгкий вес"], mistake: "Берёшь тяжёлую гантель.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "rot_band", name: "Наружная ротация с резинкой", slot: "rotator", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 20, main: ["back-deltoids"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Боком к креплению, локоть согнут под 90° и прижат.", cues: ["Локоть у бока", "Растягивай резинку наружу", "Медленно назад"], mistake: "Рывки.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "rot_wall", name: "Прижимание рук к стене", slot: "rotator", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 20, main: ["back-deltoids"], help: ["front-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Спиной к стене, локти согнуты и прижаты.", cues: ["Спиной к стене, руки согнуты", "Прижми тыльную сторону кистей", "Держи 3 секунды"], mistake: "Поясница отходит от стены.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 0, reviewedBy: null },
  { id: "farmer", name: "Прогулка с гантелями", slot: "grip", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "sec", weighted: true, lo: 20, hi: 60, main: ["forearm"], help: ["trapezius", "abs"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Гантели по бокам, корпус ровный.", cues: ["Плечи назад и вниз", "Короткие ровные шаги", "Считай секунды"], mistake: "Наклоняешься вперёд.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "wrist_cable", name: "Сгибание кистей на нижнем блоке", slot: "grip", places: ["gym"], equip: [["cable"]], load: "machine", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["forearm"], help: [], avoid: ["wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Сидя лицом к нижнему блоку, предплечья на бёдрах.", cues: ["Предплечья лежат на бёдрах", "Двигаются только кисти", "Медленно вниз"], mistake: "Отрываешь предплечья от опоры.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "hang", name: "Вис на перекладине", slot: "grip", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "time", unit: "sec", weighted: false, lo: 15, hi: 60, main: ["forearm"], help: ["upper-back"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: false, need: "", easier: "", harder: "", start: "Вис на прямых руках, хват на ширине плеч.", cues: ["Полный хват", "Плечи активны, не у ушей", "Дыши ровно"], mistake: "Висишь на суставах.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "front_squat", name: "Фронтальный присед", slot: "squat", places: ["gym"], equip: [["barbell", "rack"]], load: "barbell", unit: "rep", weighted: true, lo: 5, hi: 10, main: ["quadriceps", "gluteal"], help: ["abs", "lower-back"], avoid: ["knee", "wrist", "lower_back"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гриф лежит на передних дельтах, локти высоко, стопы на ширине плеч.", cues: ["Локти держи высоко весь подход", "Садись между коленей, корпус почти вертикально", "Вставай, толкая пол всей стопой"], mistake: "Локти падают, и гриф тянет вперёд.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "hack", name: "Гакк-присед", slot: "squat", places: ["gym"], equip: [["hack"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["quadriceps", "gluteal"], help: [], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Спина и таз прижаты к платформе, стопы на ширине плеч чуть впереди.", cues: ["Сними упоры и опускайся 3 секунды", "Глубина до мягкого упора без отрыва таза", "Вверх толкай всей стопой"], mistake: "Таз отрывается от спинки внизу.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "smith_squat", name: "Присед в машине Смита", slot: "squat", places: ["gym"], equip: [["smith"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["quadriceps", "gluteal"], help: [], avoid: ["knee", "lower_back"], level: "novice", skill: 1, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гриф на верху спины, стопы на полшага впереди грифа.", cues: ["Садись ровно вниз по направляющим", "Колени идут по линии носков", "Не выпрямляй колени до щелчка"], mistake: "Стопы прямо под грифом, и колени уходят далеко вперёд.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "db_front_squat", name: "Присед с гантелями на плечах", slot: "squat", places: ["gym", "home"], equip: [["dumbbells"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["quadriceps", "gluteal"], help: ["abs"], avoid: ["knee", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гантели стоят на плечах одним концом, локти смотрят вперёд.", cues: ["Вдохни и напряги пресс", "Садись вниз, пятки на полу", "Поднимайся ровно, локти не опускай"], mistake: "Корпус падает вперёд.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "sumo_db", name: "Плие с гантелью", slot: "squat", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 10, hi: 20, main: ["gluteal", "abductor"], help: ["quadriceps", "hamstring"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Ноги шире плеч, носки наружу, гантель висит между ног на прямых руках.", cues: ["Колени разводи в сторону носков", "Опускайся вертикально до параллели", "Вверху сожми ягодицы"], mistake: "Колени заваливаются внутрь.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "box_squat", name: "Присед до стула", slot: "squat", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["quadriceps", "gluteal"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Встань спиной к устойчивому стулу, стопы на ширине плеч.", cues: ["Отведи таз назад и опускайся 3 секунды", "Слегка коснись сиденья, не расслабляйся", "Встань без помощи рук"], mistake: "Падаешь на стул вместо контроля.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "cossack", name: "Казачий присед", slot: "lunge", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 12, main: ["quadriceps", "gluteal", "abductor"], help: ["hamstring"], avoid: ["knee", "hip"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Ноги широко, носки чуть наружу, руки перед грудью.", cues: ["Перенеси вес на одну ногу и сядь глубоко", "Другая нога прямая, носок вверх", "Повторы на каждую сторону"], mistake: "Пятка рабочей ноги отрывается от пола.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "side_lunge", name: "Выпад в сторону", slot: "lunge", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 15, main: ["quadriceps", "gluteal", "abductor"], help: [], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Стопы вместе, корпус ровный.", cues: ["Широкий шаг в сторону", "Таз назад, колено над стопой", "Оттолкнись и вернись, повторы на каждую ногу"], mistake: "Колено уходит внутрь.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pistol", name: "Пистолетик", slot: "squat", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 3, hi: 10, main: ["quadriceps", "gluteal"], help: ["abs"], avoid: ["knee", "hip"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "shrimp", harder: "", start: "Встань на одну ногу, вторая вытянута вперёд, руки перед собой.", cues: ["Опускайся медленно, пятка на полу", "Держи свободную ногу на весу", "Вставай без рывка, повторы на каждую ногу"], mistake: "Проваливаешься внизу и округляешь поясницу.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "trx_squat", name: "Присед с петлями", slot: "squat", places: ["gym", "home", "outdoor"], equip: [["trx"]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["quadriceps", "gluteal"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Держи ручки петель перед грудью, ремни слегка натянуты.", cues: ["Садись назад и вниз", "Руки только помогают держать равновесие", "Поднимайся ногами"], mistake: "Подтягиваешься руками.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "jump_squat", name: "Присед с выпрыгиванием", slot: "cond", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["quadriceps", "gluteal"], help: ["calves"], avoid: ["knee", "hip", "lower_back"], level: "novice", skill: 2, minAge: 14, maxAge: 54, axial: false, impact: true, rare: true, need: "", easier: "", harder: "", start: "Стопы на ширине плеч, полуприсед, руки отведены назад.", cues: ["Мощно выпрыгни вверх", "Приземлись мягко на всю стопу", "Сразу погаси удар приседом"], mistake: "Приземляешься на прямые ноги.", breath: "Дыши в ритме движения, не задерживай дыхание. Сбилось дыхание: сделай паузу.", pics: 2, reviewedBy: null },
  { id: "leg_press_one", name: "Жим одной ногой", slot: "squat", places: ["gym"], equip: [["leg_press"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["quadriceps", "gluteal"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Таз прижат к спинке, одна стопа по центру платформы.", cues: ["Опускай платформу 3 секунды", "Колено идёт по линии носка", "Повторы на каждую ногу"], mistake: "Таз разворачивается вслед за ногой.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "lunge_bw", name: "Выпады вперёд без веса", slot: "lunge", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["quadriceps", "gluteal"], help: ["hamstring"], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Стопы на ширине таза, руки на поясе.", cues: ["Шагни вперёд и опустись вертикально", "Заднее колено почти касается пола", "Оттолкнись передней ногой назад"], mistake: "Переднее колено уходит внутрь.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "lunge_walk", name: "Шагающие выпады", slot: "lunge", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 24, main: ["quadriceps", "gluteal"], help: ["hamstring", "calves"], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Встань прямо, впереди свободные 5–6 метров.", cues: ["Длинный шаг, корпус ровный", "Заднее колено к полу", "Сразу шагай следующей ногой"], mistake: "Короткие шаги и раскачка корпуса.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "lunge_bb", name: "Выпады назад со штангой", slot: "lunge", places: ["gym"], equip: [["barbell", "rack"]], load: "barbell", unit: "rep", weighted: true, lo: 6, hi: 12, main: ["quadriceps", "gluteal"], help: ["hamstring", "lower-back"], avoid: ["knee", "lower_back"], level: "novice", skill: 2, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гриф на верху спины, стопы на ширине таза.", cues: ["Шаг назад, вес на передней ноге", "Опускайся вертикально", "Повторы на каждую ногу"], mistake: "Теряешь равновесие из-за узкой постановки ног.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "goblet_lunge", name: "Выпад с гирей у груди", slot: "lunge", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["quadriceps", "gluteal"], help: ["abs", "hamstring"], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Прижми гирю или гантель к груди двумя руками.", cues: ["Шагни вперёд, корпус вертикально", "Опустись до касания коленом", "Вернись толчком передней ноги"], mistake: "Вес тянет корпус вперёд.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "smith_split", name: "Сплит-присед в Смите", slot: "lunge", places: ["gym"], equip: [["smith"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["quadriceps", "gluteal"], help: ["hamstring"], avoid: ["knee", "lower_back"], level: "novice", skill: 1, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гриф на верху спины, одна нога впереди, другая сзади на носке.", cues: ["Опускайся строго вниз", "Вес на пятке передней ноги", "Повторы на каждую ногу"], mistake: "Толкаешься задней ногой.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "trx_lunge", name: "Выпад с задней ногой в петле", slot: "lunge", places: ["gym", "home", "outdoor"], equip: [["trx"]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 15, main: ["quadriceps", "gluteal"], help: ["hamstring"], avoid: ["knee"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Подъём задней стопы лежит в петле, передняя стопа впереди.", cues: ["Опускайся вниз, отводя заднюю ногу назад", "Колено над стопой", "Повторы на каждую ногу"], mistake: "Стоишь слишком близко к петле.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "stepup_db", name: "Зашагивания с гантелями", slot: "lunge", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["quadriceps", "gluteal"], help: ["hamstring"], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Поставь всю стопу на устойчивую скамью или ступень высотой до колена.", cues: ["Поднимись силой верхней ноги", "Вверху выпрямись и поймай равновесие", "Опускайся 3 секунды"], mistake: "Отталкиваешься нижней ногой.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "sissy", name: "Сисси-присед", slot: "leg_ext", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 15, main: ["quadriceps"], help: [], avoid: ["knee"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Встань на колени на мягком или держись рукой за опору стоя.", cues: ["Таз и корпус одной линией", "Отклоняйся назад медленно", "Возвращайся силой передней части бедра"], mistake: "Сгибаешься в тазу.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "sumo_dl", name: "Становая тяга сумо", slot: "hinge", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 5, hi: 10, main: ["gluteal", "quadriceps", "abductor"], help: ["hamstring", "lower-back", "trapezius"], avoid: ["lower_back", "hip"], level: "novice", skill: 2, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Ноги широко, носки наружу, хват внутри коленей, гриф у голеней.", cues: ["Разведи колени и подсядь к грифу", "Напряги спину до отрыва", "Вставай, толкая пол в стороны"], mistake: "Таз поднимается раньше штанги.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "good_morning", name: "Наклоны со штангой", slot: "hinge", places: ["gym"], equip: [["barbell", "rack"]], load: "barbell", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["hamstring", "gluteal"], help: ["lower-back"], avoid: ["lower_back", "neck"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гриф на верху спины, колени мягкие.", cues: ["Отводи таз назад, спина прямая", "Наклон до натяжения задней поверхности", "Вернись, подавая таз вперёд"], mistake: "Округляешь спину и берёшь большой вес.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "rdl_one", name: "Румынская тяга на одной ноге", slot: "hinge", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["hamstring", "gluteal"], help: ["lower-back", "obliques"], avoid: [], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гантель в руке напротив опорной ноги, колено мягкое.", cues: ["Наклоняйся, отводя свободную ногу назад", "Таз ровный, не раскрывай его", "Повторы на каждую ногу"], mistake: "Таз разворачивается в сторону.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "kickstand", name: "Румынская тяга с опорой на носок", slot: "hinge", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["hamstring", "gluteal"], help: ["lower-back"], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Одна стопа впереди, вторая на носке рядом с пяткой для равновесия.", cues: ["Почти весь вес на передней ноге", "Таз назад, гантели вдоль бедра", "Повторы на каждую ногу"], mistake: "Вес делится на обе ноги.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "kb_deadlift", name: "Становая с гирей", slot: "hinge", places: ["gym", "home"], equip: [["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["gluteal", "hamstring"], help: ["lower-back", "quadriceps"], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гиря между стоп на уровне лодыжек.", cues: ["Таз назад, спина прямая, возьми гирю", "Встань, толкая пол", "Опусти на то же место"], mistake: "Тянешь круглой спиной.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "kb_swing", name: "Махи гирей", slot: "hinge", places: ["gym", "home"], equip: [["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 10, hi: 20, main: ["gluteal", "hamstring"], help: ["lower-back", "front-deltoids", "abs"], avoid: ["lower_back", "hip"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гиря на полу в шаге перед тобой, таз отведён назад.", cues: ["Заведи гирю между ног, таз назад", "Резко разогни таз, гиря взлетает сама", "Руки только держат, вверху жёсткий корпус"], mistake: "Поднимаешь гирю руками и приседаешь.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "nordic", name: "Нордические сгибания", slot: "ham", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 3, hi: 8, main: ["hamstring"], help: ["gluteal", "calves"], avoid: ["knee"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Встань на колени на мягком, стопы закреплены под опорой или партнёром.", cues: ["Корпус и бёдра одной линией", "Опускайся вперёд как можно медленнее", "Поймай себя руками и вернись"], mistake: "Сгибаешься в тазу и падаешь.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "ball_curl", name: "Сгибание ног на фитболе", slot: "ham", places: ["gym", "home"], equip: [["ball"]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 15, main: ["hamstring"], help: ["gluteal"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, пятки на мяче, таз поднят.", cues: ["Подкати мяч пятками к тазу", "Таз не опускай", "Выпрямляй ноги 3 секунды"], mistake: "Таз падает при сгибании.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "trx_curl", name: "Сгибание ног в петлях", slot: "ham", places: ["gym", "home", "outdoor"], equip: [["trx"]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["hamstring"], help: ["gluteal"], avoid: [], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, пятки в петлях, таз поднят.", cues: ["Подтяни пятки к тазу", "Держи прямую линию от плеч до коленей", "Медленно выпрями ноги"], mistake: "Провисает поясница.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "smith_rdl", name: "Румынская тяга в Смите", slot: "hinge", places: ["gym"], equip: [["smith"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["hamstring", "gluteal"], help: ["lower-back"], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гриф на уровне бёдер, стопы на ширине таза.", cues: ["Отводи таз назад, колени мягкие", "Гриф скользит вдоль ног", "Поднимайся ягодицами"], mistake: "Приседаешь вместо наклона.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "leg_curl_seat", name: "Сгибание ног сидя", slot: "ham", places: ["gym"], equip: [["leg_machines"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["hamstring"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Спина прижата, валик под нижней частью голени, бёдра закреплены.", cues: ["Сгибай до конца", "Пауза 1 секунда", "Возвращай 3 секунды до растяжения"], mistake: "Поднимаешь таз с сиденья.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "gm_band", name: "Наклоны с резинкой на плечах", slot: "hinge", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 20, main: ["hamstring", "gluteal"], help: ["lower-back"], avoid: ["neck", "lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Стой на резинке, вторая петля лежит на верху спины.", cues: ["Таз назад, спина длинная", "Наклон до натяжения бёдер", "Вернись, сжимая ягодицы"], mistake: "Резинка давит на шею. Опусти её ниже.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "gm_bw", name: "Наклоны без веса", slot: "hinge", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["hamstring", "gluteal"], help: ["lower-back"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Стопы на ширине таза, руки у висков или на груди.", cues: ["Отводи таз назад, будто закрываешь дверь", "Спина прямая", "Вернись, сжав ягодицы"], mistake: "Сгибаешь спину вместо таза.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "rack_pull", name: "Тяга с плинтов", slot: "hinge", places: ["gym"], equip: [["barbell", "rack"]], load: "barbell", unit: "rep", weighted: true, lo: 5, hi: 8, main: ["gluteal", "upper-back", "trapezius"], help: ["hamstring", "lower-back", "forearm"], avoid: ["lower_back"], level: "novice", skill: 2, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гриф на упорах чуть ниже коленей, стопы на ширине таза.", cues: ["Сведи лопатки и напряги пресс", "Встань, подавая таз вперёд", "Опусти на упоры без удара"], mistake: "Отклоняешься назад вверху.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "bridge_bb", name: "Мост со штангой с пола", slot: "glute", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["gluteal"], help: ["hamstring"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на полу, гриф с мягкой накладкой на складке бёдер.", cues: ["Пятки близко к тазу", "Подними таз, рёбра вниз", "Пауза вверху 1 секунду"], mistake: "Прогибаешься в пояснице.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "thrust_one", name: "Ягодичный мост на одной ноге от скамьи", slot: "glute", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["gluteal"], help: ["hamstring"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лопатки на краю дивана или скамьи, одна стопа на полу, вторая на весу.", cues: ["Поднимай таз до прямой линии", "Таз ровный", "Повторы на каждую ногу"], mistake: "Толкаешься поясницей.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "smith_thrust", name: "Ягодичный мост в Смите", slot: "glute", places: ["gym"], equip: [["smith", "bench"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["gluteal"], help: ["hamstring"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лопатки на скамье, гриф с накладкой на бёдрах, стопы под коленями.", cues: ["Подбородок к груди", "Вверху голени вертикально", "Опускай 2–3 секунды"], mistake: "Стопы слишком далеко, работают только бёдра.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "band_thrust", name: "Ягодичный мост с резинкой от скамьи", slot: "glute", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["gluteal"], help: ["hamstring"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лопатки на диване или скамье, резинка над коленями.", cues: ["Держи колени разведёнными", "Подними таз и сожми ягодицы", "Пауза 2 секунды"], mistake: "Колени сводятся внутрь.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "band_bridge", name: "Мост с резинкой над коленями", slot: "glute", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 15, hi: 30, main: ["gluteal"], help: ["hamstring"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, резинка над коленями, пятки у таза.", cues: ["Разведи колени и держи", "Подними таз", "Опускай медленно, не расслабляясь"], mistake: "Колени падают внутрь.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "kickback", name: "Отведение ноги назад на четвереньках", slot: "glute", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["gluteal"], help: ["hamstring"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "На четвереньках, спина ровная, пресс напряжён.", cues: ["Подними согнутую ногу пяткой вверх", "Остановись, когда ягодица сжалась", "Повторы на каждую ногу"], mistake: "Прогибаешься в пояснице.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "hydrant", name: "Отведение колена в сторону на четвереньках", slot: "glute", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["gluteal"], help: ["obliques"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "На четвереньках, колени под тазом.", cues: ["Подними согнутую ногу в сторону", "Корпус неподвижен", "Повторы на каждую ногу"], mistake: "Заваливаешься на другую сторону.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "clam", name: "Ракушка", slot: "glute", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 15, hi: 30, main: ["gluteal"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на боку, колени согнуты, стопы вместе.", cues: ["Раскрывай верхнее колено, стопы вместе", "Таз не откидывай", "Повторы на каждую сторону"], mistake: "Таз катится назад.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "clam_band", name: "Ракушка с резинкой", slot: "glute", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["gluteal"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на боку, резинка над коленями.", cues: ["Раскрой колено против резинки", "Пауза 1 секунда", "Повторы на каждую сторону"], mistake: "Рывок вместо плавного движения.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "side_leg", name: "Подъём ноги лёжа на боку", slot: "glute", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["gluteal"], help: ["obliques"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на боку, тело прямой линией, носок смотрит вперёд.", cues: ["Подними прямую ногу чуть назад и вверх", "Не выше комфортного", "Повторы на каждую ногу"], mistake: "Носок смотрит в потолок, и работает перед бедра.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "abd_machine", name: "Разведение ног в тренажёре", slot: "glute", places: ["gym"], equip: [["hip_machine"]], load: "machine", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["gluteal"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Сядь плотно, подушки снаружи коленей.", cues: ["Разводи колени плавно", "Пауза 1 секунда", "Возвращай без удара"], mistake: "Раскачиваешь корпус.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "add_machine", name: "Сведение ног в тренажёре", slot: "glute", places: ["gym"], equip: [["hip_machine"]], load: "machine", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["abductor"], help: [], avoid: ["hip"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Сядь плотно, подушки с внутренней стороны коленей.", cues: ["Начни с комфортной ширины", "Своди колени плавно", "Возвращай 3 секунды"], mistake: "Слишком широкий старт и боль в паху.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "side_add", name: "Подъём нижней ноги лёжа на боку", slot: "glute", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["abductor"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на боку, верхняя нога стоит впереди.", cues: ["Поднимай прямую нижнюю ногу", "Пауза вверху", "Повторы на каждую ногу"], mistake: "Поднимаешь за счёт рывка.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "band_walk", name: "Шаги в сторону с резинкой", slot: "glute", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 24, main: ["gluteal"], help: ["quadriceps"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Резинка над коленями или на лодыжках, лёгкий полуприсед.", cues: ["Шагай в сторону, сохраняя натяжение", "Корпус не раскачивай", "Столько же шагов обратно"], mistake: "Стопы сходятся вместе, резинка провисает.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "band_abd", name: "Отведение ноги в сторону с резинкой", slot: "glute", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 20, main: ["gluteal"], help: ["obliques"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Резинка на лодыжках, рука держит опору.", cues: ["Отводи прямую ногу в сторону и чуть назад", "Корпус ровный", "Повторы на каждую ногу"], mistake: "Наклоняешься в другую сторону.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "wall_pushup", name: "Отжимания от стены", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 25, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "incline_pushup", start: "Ладони на стене на уровне груди, стопы на шаг от стены.", cues: ["Тело прямое", "Опускайся к стене 3 секунды", "Мягко оттолкнись"], mistake: "Таз уходит назад.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "knee_pushup", name: "Отжимания с колен", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 20, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: ["wrist", "knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "pushup", start: "Колени на мягком, ладони чуть шире плеч, тело прямое от колен до плеч.", cues: ["Локти под углом 45°", "Грудь почти касается пола", "Выжми себя без прогиба"], mistake: "Таз остаётся сзади.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "wide_pushup", name: "Широкие отжимания", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["chest"], help: ["front-deltoids", "triceps"], avoid: ["wrist", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "push10", easier: "", harder: "", start: "Ладони на полторы ширины плеч, тело прямой линией.", cues: ["Опускайся до мягкого растяжения груди", "Локти не выше плеч", "Пресс напряжён"], mistake: "Локти уходят к ушам.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "diamond", name: "Алмазные отжимания", slot: "triceps", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["triceps"], help: ["chest", "front-deltoids"], avoid: ["wrist", "elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "push12", easier: "", harder: "", start: "Ладони вместе под грудью, пальцы образуют ромб.", cues: ["Локти вдоль корпуса", "Опускайся грудью к кистям", "Полностью выпрями руки"], mistake: "Локти в стороны.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pseudo", name: "Отжимания с наклоном вперёд", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 4, hi: 12, main: ["chest", "front-deltoids"], help: ["triceps", "abs"], avoid: ["wrist", "shoulder", "elbow"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "push25", easier: "", harder: "", start: "Ладони на уровне пояса, пальцы в стороны, плечи впереди кистей.", cues: ["Сохраняй наклон вперёд", "Локти вдоль корпуса", "Тело жёсткое"], mistake: "Плечи возвращаются назад за кисти.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "spider_pushup", name: "Отжимания с коленом к локтю", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 16, main: ["chest", "obliques"], help: ["triceps", "front-deltoids"], avoid: ["wrist", "hip"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "push15", easier: "", harder: "", start: "Упор лёжа, ладони чуть шире плеч.", cues: ["Опускаясь, подтяни колено к локтю", "Таз не поднимай", "Чередуй стороны"], mistake: "Проваливается поясница.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "band_pushup", name: "Отжимания с резинкой", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: ["wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "push12", easier: "", harder: "", start: "Резинка проходит по лопаткам, концы под ладонями.", cues: ["Опускайся до пола под контролем", "Локти под 45°", "Дожимай до конца"], mistake: "Резинка соскальзывает на шею.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "trx_press", name: "Жим в петлях", slot: "hpress", places: ["gym", "home", "outdoor"], equip: [["trx"]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["chest"], help: ["triceps", "front-deltoids", "abs"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Петли перед грудью, тело наклонено, чем ниже наклон, тем тяжелее.", cues: ["Тело прямой доской", "Опускай грудь между рук", "Выжми, сводя руки"], mistake: "Прогибаешься в пояснице.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "smith_bench", name: "Жим лёжа в Смите", slot: "hpress", places: ["gym"], equip: [["smith", "bench"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["chest"], help: ["triceps", "front-deltoids"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Скамья так, чтобы гриф опускался на середину груди.", cues: ["Лопатки сведены", "Опускай 3 секунды", "Поставь нижние упоры"], mistake: "Гриф идёт к шее.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "smith_incline", name: "Наклонный жим в Смите", slot: "ipress", places: ["gym"], equip: [["smith", "bench"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["chest", "front-deltoids"], help: ["triceps"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Наклон скамьи около 30°, гриф над верхом груди.", cues: ["Лопатки сведены", "Опускай к верху груди", "Не выключай локти рывком"], mistake: "Слишком крутая спинка.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pec_deck", name: "Сведение в тренажёре «бабочка»", slot: "fly", places: ["gym"], equip: [["pec_deck"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["chest"], help: [], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Спина прижата, ручки на уровне середины груди.", cues: ["Локти чуть согнуты", "Своди плавно и держи секунду", "Возвращай до мягкого растяжения"], mistake: "Плечи уходят вперёд.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "fly_incline", name: "Разведение на наклонной", slot: "fly", places: ["gym"], equip: [["dumbbells", "bench"]], load: "pair", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["chest"], help: ["front-deltoids"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Скамья под 30°, гантели над грудью, ладони друг к другу.", cues: ["Локти мягкие", "Опускай по дуге до растяжения", "Своди без удара"], mistake: "Берёшь вес как для жима.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "assist_dips", name: "Брусья с поддержкой", slot: "hpress", places: ["gym"], equip: [["assist"]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 12, main: ["chest", "triceps"], help: ["front-deltoids"], avoid: ["shoulder", "elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "dips", start: "Колени или стопы на платформе гравитрона, руки на брусьях.", cues: ["Чем больше вес на стеке, тем легче", "Опускайся до прямого угла в локтях", "Прибавляя, уменьшай помощь"], mistake: "Слишком большая помощь и нет нагрузки.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "kb_floor", name: "Жим гири с пола", slot: "hpress", places: ["gym", "home"], equip: [["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["chest"], help: ["triceps", "abs"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на полу, колени согнуты, гиря на предплечье.", cues: ["Кисть прямая", "Выжми вертикально", "Повторы на каждую руку"], mistake: "Кисть заламывается назад.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "close_bench", name: "Жим узким хватом", slot: "triceps", places: ["gym"], equip: [["barbell", "bench", "rack"]], load: "barbell", unit: "rep", weighted: true, lo: 6, hi: 10, main: ["triceps"], help: ["chest", "front-deltoids"], avoid: ["wrist", "elbow"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на скамье, хват на ширине плеч.", cues: ["Локти вдоль корпуса", "Гриф к низу груди", "Дожимай трицепсом"], mistake: "Хват уже плеч и боль в кистях.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "bench_dips", name: "Обратные отжимания от опоры", slot: "triceps", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["triceps"], help: ["chest", "front-deltoids"], avoid: ["shoulder", "wrist", "elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Ладони на краю устойчивой скамьи или стула, таз рядом с краем.", cues: ["Опускайся до прямого угла в локтях", "Локти назад", "Плечи не поднимай"], mistake: "Слишком глубоко, и болит плечо.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "arnold", name: "Жим Арнольда", slot: "vpress", places: ["gym"], equip: [["dumbbells", "bench"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["front-deltoids"], help: ["triceps"], avoid: ["shoulder"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Сидя, гантели у плеч, ладони к себе.", cues: ["Разворачивай ладони вперёд по пути вверх", "Спина на спинке", "Опускай тем же путём"], mistake: "Прогиб в пояснице.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "push_press", name: "Швунг жимовой", slot: "vpress", places: ["gym"], equip: [["barbell", "rack"]], load: "barbell", unit: "rep", weighted: true, lo: 3, hi: 6, main: ["front-deltoids"], help: ["triceps", "quadriceps", "gluteal"], avoid: ["shoulder", "lower_back", "knee", "neck"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гриф на плечах, стопы на ширине таза.", cues: ["Короткий подсед с прямым корпусом", "Мощно встань и дожми руками", "Прими штангу на мягкие ноги"], mistake: "Долгий подсед и наклон вперёд.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "hspu", name: "Отжимания в стойке у стены", slot: "vpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 2, hi: 10, main: ["front-deltoids"], help: ["triceps", "trapezius"], avoid: ["shoulder", "wrist", "neck", "elbow"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "push35", easier: "pike", harder: "", start: "Стойка на руках у стены, ладони чуть шире плеч.", cues: ["Опускайся макушкой к мягкому коврику", "Пресс и ягодицы напряжены", "Выжми до прямых рук"], mistake: "Прогибаешься дугой и падаешь на голову.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "handstand", name: "Стойка на руках у стены", slot: "vpress", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 15, hi: 60, main: ["front-deltoids"], help: ["trapezius", "abs"], avoid: ["shoulder", "wrist", "neck"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "push25", easier: "", harder: "", start: "Ладони на ширине плеч в ладони от стены, зайди ногами вверх.", cues: ["Выталкивай пол", "Рёбра вниз, ягодицы напряжены", "Спускайся по одной ноге"], mistake: "Прогиб и согнутые локти.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "kb_press", name: "Жим гири стоя", slot: "vpress", places: ["gym", "home"], equip: [["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 5, hi: 12, main: ["front-deltoids"], help: ["triceps", "obliques"], avoid: ["shoulder"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гиря у плеча на предплечье, кисть прямая.", cues: ["Сожми ягодицы и пресс", "Жми чуть по дуге вверх", "Повторы на каждую руку"], mistake: "Отклоняешься в сторону.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "smith_press", name: "Жим вверх в Смите сидя", slot: "vpress", places: ["gym"], equip: [["smith", "bench"]], load: "machine", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["front-deltoids"], help: ["triceps"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Спинка почти вертикально, гриф перед лицом.", cues: ["Опускай до уровня подбородка", "Локти под грифом", "Не выключай локти рывком"], mistake: "Опускаешь за голову.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "front_raise", name: "Подъём гантелей перед собой", slot: "lat_raise", places: ["gym", "home"], equip: [["dumbbells"]], load: "pair", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["front-deltoids"], help: [], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гантели у бёдер, корпус ровный.", cues: ["Подними до уровня глаз", "Без раскачки", "Опускай 3 секунды"], mistake: "Закидываешь корпусом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "side_lying_raise", name: "Подъём гантели лёжа на боку", slot: "lat_raise", places: ["gym", "home"], equip: [["dumbbells"]], load: "single", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["front-deltoids"], help: ["back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на боку на скамье или полу, гантель перед бедром.", cues: ["Подними руку до угла 45°", "Локоть мягкий", "Повторы на каждую руку"], mistake: "Слишком большой вес.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "chinup", name: "Подтягивания обратным хватом", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 12, main: ["upper-back", "biceps"], help: ["forearm"], avoid: ["elbow", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "pull5", easier: "neg_pullup", harder: "", start: "Вис, ладони к себе на ширине плеч.", cues: ["Начни движение лопатками", "Тяни грудь к перекладине", "Опускайся до почти прямых рук"], mistake: "Раскачиваешься ногами.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pull_neutral", name: "Подтягивания параллельным хватом", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 12, main: ["upper-back"], help: ["biceps", "forearm"], avoid: ["elbow", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "pull5", easier: "neg_pullup", harder: "", start: "Вис на параллельных ручках, ладони друг к другу.", cues: ["Плечи вниз от ушей", "Локти к рёбрам", "Опускайся 2–3 секунды"], mistake: "Подбородок тянется, а спина не работает.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pull_wide", name: "Подтягивания широким хватом", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 4, hi: 10, main: ["upper-back"], help: ["biceps", "back-deltoids"], avoid: ["shoulder", "elbow"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "pull8", easier: "pullup", harder: "", start: "Вис, хват на полторы ширины плеч.", cues: ["Своди лопатки вниз", "Тяни локти к карманам", "Без рывка внизу"], mistake: "Слишком широкий хват и короткая амплитуда.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "assist_pull", name: "Подтягивания в гравитроне", slot: "vpull", places: ["gym"], equip: [["assist"]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 12, main: ["upper-back"], help: ["biceps"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "pullup", start: "Колени или стопы на платформе, хват чуть шире плеч.", cues: ["Чем больше вес на стеке, тем легче", "Тяни грудь к рукам", "Со временем уменьшай помощь"], mistake: "Отталкиваешься ногами от платформы.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "band_pull", name: "Подтягивания с резинкой", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["pullup_bar", "bands"]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 12, main: ["upper-back"], help: ["biceps", "forearm"], avoid: ["shoulder", "elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "pullup", start: "Резинка закреплена на турнике, колено или стопа в петле.", cues: ["Начни лопатками", "Подбородок над перекладиной", "Медленно вниз"], mistake: "Слишком толстая резинка, работает она, а не спина.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "scap_pull", name: "Подтягивания лопатками", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["upper-back"], help: ["trapezius", "forearm"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "neg_pullup", start: "Вис на прямых руках.", cues: ["Опусти плечи от ушей, руки прямые", "Пауза 1–2 секунды", "Вернись в вис медленно"], mistake: "Сгибаешь локти.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "hold_pull", name: "Вис на согнутых руках", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "time", unit: "sec", weighted: false, lo: 5, hi: 30, main: ["upper-back", "biceps"], help: ["forearm"], avoid: ["shoulder", "elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "neg_pullup", start: "Встань на опору, подбородок над перекладиной.", cues: ["Убери опору и держи", "Плечи вниз", "Дыши и опускайся медленно"], mistake: "Задираешь подбородок.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "archer_pull", name: "Подтягивания лучника", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 3, hi: 8, main: ["upper-back"], help: ["biceps", "forearm"], avoid: ["shoulder", "elbow"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "pull12", easier: "pull_wide", harder: "", start: "Широкий вис.", cues: ["Тянись к одной руке, вторая почти прямая", "Опускайся под контролем", "Чередуй стороны"], mistake: "Разворачиваешь корпус.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "muscle_up", name: "Выход силой", slot: "vpull", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 1, hi: 6, main: ["upper-back", "triceps"], help: ["chest", "biceps", "forearm"], avoid: ["shoulder", "elbow", "wrist"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "pull12", easier: "pull_wide", harder: "", start: "Вис, хват чуть шире плеч, перекладина глубоко в ладони.", cues: ["Мощно подтянись к низу груди", "Быстро переведи локти над перекладиной", "Дожми до прямых рук"], mistake: "Забрасываешь по одной руке.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "tbar", name: "Тяга Т-грифа", slot: "hpull", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 6, hi: 12, main: ["upper-back"], help: ["biceps", "back-deltoids", "lower-back"], avoid: ["lower_back"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Один конец грифа в углу, стань над штангой, наклон около 45°.", cues: ["Спина прямая", "Тяни к низу груди", "Опускай до растяжения"], mistake: "Выпрямляешься на каждом повторе.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "pendlay", name: "Тяга штанги с пола в наклоне", slot: "hpull", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 5, hi: 8, main: ["upper-back"], help: ["biceps", "back-deltoids", "lower-back"], avoid: ["lower_back"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Корпус почти параллельно полу, штанга на полу.", cues: ["Каждый повтор начинай с пола", "Резко тяни к низу груди", "Корпус неподвижен"], mistake: "Поднимаешь грудь рывком.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "chest_row", name: "Тяга гантелей с упором грудью", slot: "hpull", places: ["gym"], equip: [["dumbbells", "bench"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["upper-back"], help: ["biceps", "back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Ложись грудью на наклонную скамью, гантели свисают.", cues: ["Тяни локти к тазу", "Сведи лопатки", "Опускай до растяжения"], mistake: "Отрываешь грудь от скамьи.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "db_row2", name: "Тяга двух гантелей в наклоне", slot: "hpull", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["upper-back"], help: ["biceps", "back-deltoids", "lower-back"], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Наклон около 45°, спина прямая, колени мягкие.", cues: ["Тяни гантели к поясу", "Локти вдоль корпуса", "Не вставай"], mistake: "Спина округляется.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "trx_row", name: "Тяга в петлях", slot: "hpull", places: ["gym", "home", "outdoor"], equip: [["trx"]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["upper-back"], help: ["biceps", "back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Держись за ручки, тело наклонено назад. Ближе стопы к креплению: тяжелее.", cues: ["Тело прямое", "Тяни грудь к рукам", "Опускайся 3 секунды"], mistake: "Таз провисает.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "renegade", name: "Тяга гантели в планке", slot: "hpull", places: ["gym", "home"], equip: [["dumbbells"]], load: "pair", unit: "rep", weighted: true, lo: 6, hi: 12, main: ["upper-back", "abs"], help: ["obliques", "biceps"], avoid: ["wrist", "shoulder", "lower_back"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "push10", easier: "", harder: "", start: "Упор лёжа на гантелях, стопы широко.", cues: ["Тяни одну гантель к поясу", "Таз не разворачивай", "Чередуй руки"], mistake: "Качаешь тазом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "superman", name: "Супермен", slot: "side", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["lower-back"], help: ["gluteal", "back-deltoids"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на животе, руки вытянуты вперёд.", cues: ["Подними руки и ноги невысоко", "Пауза 2 секунды", "Шея продолжает спину"], mistake: "Задираешь голову и рывком поднимаешься.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "rear_machine", name: "Обратная «бабочка»", slot: "rear", places: ["gym"], equip: [["pec_deck"]], load: "machine", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["back-deltoids"], help: ["trapezius"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Грудь прижата к спинке, ручки на уровне плеч.", cues: ["Разводи руки в стороны", "Локти чуть согнуты", "Возвращай без удара"], mistake: "Сводишь лопатки вместо работы плеч.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "trx_face", name: "Тяга к лицу в петлях", slot: "rear", places: ["gym", "home", "outdoor"], equip: [["trx"]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 20, main: ["back-deltoids"], help: ["trapezius", "biceps"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Держись за ручки, небольшой наклон назад.", cues: ["Тяни руки к вискам, локти высоко", "Тело прямое", "Возвращайся медленно"], mistake: "Прогиб в пояснице.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "trx_y", name: "Разведение буквой Y в петлях", slot: "rear", places: ["gym", "home", "outdoor"], equip: [["trx"]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 15, main: ["back-deltoids", "trapezius"], help: ["front-deltoids"], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Наклон назад, руки прямые перед собой.", cues: ["Подними прямые руки вверх и в стороны", "Плечи не поднимай", "Опускайся медленно"], mistake: "Сгибаешь локти.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "band_apart", name: "Растягивание резинки перед грудью", slot: "rear", places: ["gym", "home", "outdoor"], equip: [["bands"]], load: "band", unit: "rep", weighted: false, lo: 12, hi: 25, main: ["back-deltoids"], help: ["trapezius"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Резинка в прямых руках на уровне груди.", cues: ["Разводи руки, растягивая резинку", "Плечи вниз", "Возвращай медленно"], mistake: "Поднимаешь плечи к ушам.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "shrug_bb", name: "Шраги со штангой", slot: "shrug", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["trapezius"], help: ["forearm"], avoid: ["neck"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Штанга в опущенных руках, корпус ровный.", cues: ["Подними плечи строго вверх", "Пауза 1 секунда", "Опускай до растяжения"], mistake: "Крутишь плечами.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "shrug_db", name: "Шраги с гантелями", slot: "shrug", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["trapezius"], help: ["forearm"], avoid: ["neck"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гантели по бокам, взгляд прямо.", cues: ["Плечи к ушам без вращения", "Пауза вверху", "Медленно вниз"], mistake: "Наклоняешь голову вперёд.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "hammer", name: "Молотковые сгибания", slot: "biceps", places: ["gym", "home"], equip: [["dumbbells"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["biceps"], help: ["forearm"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гантели по бокам, ладони друг к другу.", cues: ["Локти неподвижны", "Подними до плеч", "Опускай 3 секунды"], mistake: "Раскачиваешься.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "curl_incline", name: "Сгибания на наклонной скамье", slot: "biceps", places: ["gym"], equip: [["dumbbells", "bench"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["biceps"], help: [], avoid: ["shoulder", "elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Спинка под 45–60°, руки свисают за корпусом.", cues: ["Плечи прижаты к спинке", "Локти не выводи вперёд", "Внизу полностью растяни бицепс"], mistake: "Плечи уходят вперёд.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "curl_conc", name: "Концентрированное сгибание", slot: "biceps", places: ["gym", "home"], equip: [["dumbbells"]], load: "single", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["biceps"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Сидя, локоть упирается во внутреннюю часть бедра.", cues: ["Поднимай только предплечьем", "Вверху сожми бицепс", "Повторы на каждую руку"], mistake: "Помогаешь плечом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "preacher", name: "Сгибания на скамье Скотта", slot: "biceps", places: ["gym"], equip: [["barbell", "bench"]], load: "barbell", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["biceps"], help: ["forearm"], avoid: ["elbow", "wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Плечи полностью лежат на наклонной подушке.", cues: ["Опускай почти до прямых рук", "Без рывка внизу", "Подними до вертикали предплечий"], mistake: "Бросаешь вес внизу.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "zottman", name: "Сгибания Зоттмана", slot: "biceps", places: ["gym", "home"], equip: [["dumbbells"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["biceps", "forearm"], help: [], avoid: ["elbow", "wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гантели по бокам, ладони вперёд.", cues: ["Подними ладонями вверх", "Вверху разверни ладони вниз", "Опускай 3 секунды"], mistake: "Слишком большой вес на опускании.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "curl_reverse", name: "Сгибания обратным хватом", slot: "biceps", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["forearm", "biceps"], help: [], avoid: ["elbow", "wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Штанга в опущенных руках, ладони вниз.", cues: ["Локти у корпуса", "Кисти прямые", "Опускай медленно"], mistake: "Кисти сгибаются.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "curl_kb", name: "Сгибание рук с гирей", slot: "biceps", places: ["gym", "home"], equip: [["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["biceps"], help: ["forearm"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Держи гирю за дужку двумя руками у бёдер.", cues: ["Локти прижаты", "Подними к груди", "Опускай 3 секунды"], mistake: "Закидываешь корпусом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "trx_biceps", name: "Сгибания на бицепс в петлях", slot: "biceps", places: ["gym", "home", "outdoor"], equip: [["trx"]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 15, main: ["biceps"], help: ["forearm"], avoid: ["elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Наклон назад, ладони вверх, руки прямые.", cues: ["Локти высоко и неподвижны", "Сгибай руки, подтягивая тело ко лбу", "Медленно назад"], mistake: "Локти падают вниз.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "skull", name: "Французский жим лёжа", slot: "triceps", places: ["gym"], equip: [["barbell", "bench"]], load: "barbell", unit: "rep", weighted: true, lo: 8, hi: 12, main: ["triceps"], help: [], avoid: ["elbow", "wrist"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа, штанга на прямых руках над лбом.", cues: ["Сгибай только локти", "Опускай за макушку", "Локти не разводи"], mistake: "Плечи ходят вместе с руками.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "skull_db", name: "Французский жим с гантелями", slot: "triceps", places: ["gym", "home"], equip: [["dumbbells"]], load: "pair", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["triceps"], help: [], avoid: ["elbow"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на скамье или полу, гантели над плечами, ладони друг к другу.", cues: ["Опускай гантели к вискам", "Плечи неподвижны", "Выпрями до конца"], mistake: "Локти расходятся.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "kick_db", name: "Отведение гантели назад", slot: "triceps", places: ["gym", "home"], equip: [["dumbbells"]], load: "pair", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["triceps"], help: ["back-deltoids"], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Наклон с прямой спиной, плечи вдоль корпуса.", cues: ["Выпрями руки назад", "Пауза 1 секунда", "Верни до прямого угла"], mistake: "Машешь всей рукой.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "tri_one", name: "Разгибание одной рукой из-за головы", slot: "triceps", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 10, hi: 15, main: ["triceps"], help: [], avoid: ["elbow", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гантель над головой в одной руке, вторая поддерживает локоть.", cues: ["Локоть смотрит вверх", "Опускай за голову до растяжения", "Повторы на каждую руку"], mistake: "Прогибаешь поясницу.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "trx_tri", name: "Разгибание рук в петлях", slot: "triceps", places: ["gym", "home", "outdoor"], equip: [["trx"]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 15, main: ["triceps"], help: ["abs"], avoid: ["elbow", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лицом вниз, руки вытянуты перед собой, тело наклонено.", cues: ["Сгибай локти, голова идёт к рукам", "Тело прямое", "Выпрями руки"], mistake: "Таз провисает.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "wrist_bb", name: "Сгибание кистей со штангой или гантелью", slot: "grip", places: ["gym", "home"], equip: [["barbell"], ["dumbbells"]], load: "single", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["forearm"], help: [], avoid: ["wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Предплечья на скамье или бёдрах, кисти свисают.", cues: ["Двигаются только кисти", "Полная амплитуда", "Медленно вниз"], mistake: "Отрываешь предплечья.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "calf_seat", name: "Подъём на носки сидя", slot: "calf", places: ["gym"], equip: [["calf_machine"]], load: "machine", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["calves"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Подушка на бёдрах, носки на краю платформы.", cues: ["Опусти пятки до растяжения", "Поднимись и держи 1 секунду", "Без отбива внизу"], mistake: "Короткие быстрые движения.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "calf_bw", name: "Подъём на носки стоя", slot: "calf", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 15, hi: 30, main: ["calves"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "calf_one", start: "Стопы на ширине таза, рука на опоре.", cues: ["Поднимись на носки как можно выше", "Пауза 1 секунда", "Опускай 3 секунды"], mistake: "Заваливаешься на внешний край стопы.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "calf_db", name: "Подъём на носки с гантелями", slot: "calf", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "rep", weighted: true, lo: 12, hi: 20, main: ["calves"], help: ["forearm"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гантели по бокам, носки на ступеньке или на полу.", cues: ["Колени почти прямые", "Полная амплитуда", "Пауза вверху"], mistake: "Пружинишь.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "smith_calf", name: "Подъём на носки в Смите", slot: "calf", places: ["gym"], equip: [["smith"]], load: "machine", unit: "rep", weighted: true, lo: 10, hi: 20, main: ["calves"], help: [], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гриф на верху спины, носки на подставке.", cues: ["Растяжение внизу 1 секунду", "Выше на носки", "Опускай медленно"], mistake: "Сгибаешь колени.", breath: "Вдох на опускании, выдох на усилии. Перед тяжёлым повтором вдохни животом и напряги пресс.", pics: 2, reviewedBy: null },
  { id: "crunch", name: "Скручивания", slot: "abs", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 10, hi: 25, main: ["abs"], help: [], avoid: ["neck"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, колени согнуты, руки у висков.", cues: ["Поднимай лопатки, рёбра к тазу", "Поясница на полу", "Выдох вверху"], mistake: "Тянешь голову руками.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "bicycle", name: "Велосипед", slot: "abs", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 30, main: ["abs", "obliques"], help: [], avoid: ["neck", "lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, ноги подняты, руки у висков.", cues: ["Тяни плечо к противоположному колену", "Вторую ногу выпрямляй", "Двигайся медленно"], mistake: "Быстрые рывки шеей.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "rev_crunch", name: "Обратные скручивания", slot: "abs", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 20, main: ["abs"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, колени согнуты над тазом, ладони на полу.", cues: ["Подкрути таз и оторви его от пола", "Колени к груди", "Опускай без удара"], mistake: "Раскачиваешь ноги.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "leg_lower", name: "Подъём прямых ног лёжа", slot: "abs", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["abs"], help: [], avoid: ["lower_back", "hip"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, поясница прижата, ладони под тазом.", cues: ["Подними ноги до вертикали", "Опускай 3–4 секунды", "Остановись, когда поясница отрывается"], mistake: "Прогиб в пояснице.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "hang_leg", name: "Подъём прямых ног в висе", slot: "abs", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 12, main: ["abs"], help: ["obliques", "forearm"], avoid: ["shoulder", "lower_back"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "leg_raise", harder: "", start: "Вис, плечи активны.", cues: ["Подкручивай таз", "Подними ноги до уровня пояса", "Опускай без раскачки"], mistake: "Машешь ногами.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "toes_bar", name: "Носки к перекладине", slot: "abs", places: ["gym", "home", "outdoor"], equip: [["pullup_bar"]], load: "body", unit: "rep", weighted: false, lo: 3, hi: 10, main: ["abs"], help: ["upper-back", "forearm"], avoid: ["shoulder", "lower_back"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "pull8", easier: "hang_leg", harder: "", start: "Вис на прямых руках.", cues: ["Подними ноги к перекладине", "Лопатки включены", "Опускай медленно"], mistake: "Раскачка корпусом.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "hollow", name: "Лодочка на спине", slot: "abs", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 15, hi: 45, main: ["abs"], help: [], avoid: ["lower_back", "neck"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, руки за головой, ноги прямые.", cues: ["Прижми поясницу и оторви лопатки и ноги", "Тяжело: согни колени", "Дыши коротко"], mistake: "Поясница отрывается от пола.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "vups", name: "Складка", slot: "abs", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["abs"], help: [], avoid: ["lower_back", "neck", "hip"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, руки за головой, ноги прямые.", cues: ["Подними ноги и корпус навстречу", "Коснись стоп", "Опускайся под контролем"], mistake: "Падаешь на спину.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "wheel", name: "Прокат ролика", slot: "abs", places: ["gym", "home"], equip: [["wheel"]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 15, main: ["abs"], help: ["upper-back", "front-deltoids"], avoid: ["lower_back", "shoulder"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "На коленях, ролик под плечами, таз подкручен.", cues: ["Катись вперёд, пока держишь поясницу", "Руки прямые", "Вернись силой пресса"], mistake: "Проваливается поясница.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "ball_tuck", name: "Подтягивание коленей на фитболе", slot: "abs", places: ["gym", "home"], equip: [["ball"]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 15, main: ["abs"], help: ["front-deltoids"], avoid: ["wrist"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Упор лёжа, голени на мяче.", cues: ["Подкати мяч коленями к груди", "Плечи над кистями", "Вернись в прямую линию"], mistake: "Таз провисает.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "chair_knee", name: "Подъём коленей в упоре", slot: "abs", places: ["gym", "outdoor"], equip: [["dip_bars"]], load: "body", unit: "rep", weighted: false, lo: 8, hi: 15, main: ["abs"], help: ["obliques"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Упор на предплечьях или прямых руках на брусьях.", cues: ["Подкрути таз", "Колени к груди", "Опускай без раскачки"], mistake: "Работают только бёдра.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "flutter", name: "Ножницы лёжа", slot: "abs", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 15, hi: 45, main: ["abs"], help: [], avoid: ["lower_back", "hip"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, поясница прижата, ноги чуть над полом.", cues: ["Двигай прямыми ногами попеременно", "Поясница на полу", "Дыши"], mistake: "Прогиб в пояснице.", breath: "Дыши ровно, не задерживай дыхание.", pics: 2, reviewedBy: null },
  { id: "heel_touch", name: "Касания пяток", slot: "side", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 30, main: ["obliques"], help: ["abs"], avoid: ["neck"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, колени согнуты, лопатки чуть оторваны.", cues: ["Тянись рукой к пятке", "Чередуй стороны", "Подбородок не прижимай"], mistake: "Тянешь шею.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "twist", name: "Русский поворот", slot: "side", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 12, hi: 30, main: ["obliques"], help: ["abs"], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Сидя, корпус отклонён назад, колени согнуты.", cues: ["Поворачивай грудь, а не только руки", "Спина прямая", "Двигайся медленно"], mistake: "Круглая спина и рывки.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "side_leg_plank", name: "Боковая планка с подъёмом ноги", slot: "side", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["obliques", "gluteal"], help: [], avoid: ["shoulder"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Боковая планка на предплечье.", cues: ["Подними верхнюю ногу", "Таз не опускай", "Повторы на каждую сторону"], mistake: "Заваливаешься вперёд.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "copenhagen", name: "Копенгагенская планка", slot: "side", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 8, hi: 30, main: ["abductor", "obliques"], help: [], avoid: ["shoulder", "knee", "hip"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Боковая планка, верхняя нога лежит на скамье или стуле.", cues: ["Подними таз до прямой линии", "Проще: опора под коленом", "По времени на каждую сторону"], mistake: "Провисает таз.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "suitcase", name: "Прогулка с весом в одной руке", slot: "side", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "sec", weighted: true, lo: 20, hi: 60, main: ["obliques", "forearm"], help: ["trapezius"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гантель или гиря в одной руке, корпус ровный.", cues: ["Иди медленно", "Не наклоняйся к весу", "Время на каждую сторону"], mistake: "Заваливаешься в сторону.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "overhead_carry", name: "Прогулка с весом над головой", slot: "side", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "sec", weighted: true, lo: 15, hi: 45, main: ["front-deltoids", "obliques"], help: ["trapezius", "abs"], avoid: ["shoulder", "neck", "lower_back"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Вес на прямой руке над плечом.", cues: ["Рёбра вниз", "Короткие шаги", "Время на каждую руку"], mistake: "Прогибаешь поясницу.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "wipers", name: "Дворники лёжа", slot: "side", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 16, main: ["obliques"], help: ["abs"], avoid: ["lower_back", "hip"], level: "novice", skill: 2, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, руки в стороны, ноги подняты.", cues: ["Опускай ноги вбок, плечи на полу", "Проще: согни колени", "Возвращай медленно"], mistake: "Плечи отрываются от пола.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "windmill", name: "Мельница", slot: "side", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 5, hi: 10, main: ["obliques", "front-deltoids"], help: ["hamstring", "gluteal"], avoid: ["shoulder", "lower_back"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Вес над головой на прямой руке, носки повёрнуты от него.", cues: ["Отводи таз в сторону веса", "Смотри на гирю", "Повторы на каждую сторону"], mistake: "Сгибаешь спину.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "bear_hold", name: "Медвежья планка", slot: "abs", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 15, hi: 45, main: ["abs"], help: ["front-deltoids", "quadriceps"], avoid: ["wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "На четвереньках, колени оторваны от пола на ладонь.", cues: ["Спина ровная", "Отталкивай пол руками", "Дыши ровно"], mistake: "Таз поднимается вверх.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "bear_crawl", name: "Медвежья походка", slot: "cond", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["abs", "front-deltoids"], help: ["quadriceps"], avoid: ["wrist", "knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "На четвереньках, колени чуть над полом.", cues: ["Шагай противоположными рукой и ногой", "Таз низко", "Небольшие шаги"], mistake: "Раскачиваешь таз.", breath: "Дыши ровно, не задерживай дыхание.", pics: 2, reviewedBy: null },
  { id: "getup", name: "Турецкий подъём", slot: "side", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 1, hi: 5, main: ["front-deltoids", "abs"], help: ["gluteal", "obliques"], avoid: ["shoulder", "knee", "wrist"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, вес на прямой руке, колено с той же стороны согнуто.", cues: ["Поднимись на локоть, затем на ладонь", "Подними таз и подведи ногу под себя", "Встань и вернись тем же путём"], mistake: "Торопишься и теряешь руку из вида.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "halo", name: "Гало с гирей", slot: "side", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "single", unit: "rep", weighted: true, lo: 6, hi: 12, main: ["front-deltoids"], help: ["abs", "trapezius"], avoid: ["shoulder", "neck"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Держи гирю двумя руками у груди.", cues: ["Веди гирю вокруг головы", "Рёбра вниз", "Меняй направление"], mistake: "Прогибаешь поясницу.", breath: "Вдох на опускании, выдох на усилии. Опускай 2–3 секунды, поднимай уверенно, без рывка.", pics: 2, reviewedBy: null },
  { id: "reverse_plank", name: "Обратная планка", slot: "side", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 15, hi: 45, main: ["gluteal", "lower-back"], help: ["hamstring", "triceps"], avoid: ["wrist", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Сидя, ладони за спиной, ноги прямые.", cues: ["Подними таз до прямой линии", "Плечи раскрыты", "Дыши ровно"], mistake: "Таз провисает.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "burpee", name: "Бёрпи", slot: "cond", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 6, hi: 15, main: ["chest", "quadriceps"], help: ["abs", "front-deltoids"], avoid: ["knee", "wrist", "shoulder", "lower_back"], level: "novice", skill: 2, minAge: 14, maxAge: 54, axial: false, impact: true, rare: true, need: "", easier: "", harder: "", start: "Встань прямо, стопы на ширине плеч.", cues: ["Присядь и отставь ноги в упор лёжа", "Отожмись или просто удержи планку", "Подтяни ноги и мягко выпрыгни"], mistake: "Поясница провисает в упоре.", breath: "Дыши в ритме движения, не задерживай дыхание. Сбилось дыхание: сделай паузу.", pics: 1, reviewedBy: null },
  { id: "rope", name: "Прыжки со скакалкой", slot: "cond", places: ["gym", "home", "outdoor"], equip: [["rope"]], load: "time", unit: "sec", weighted: false, lo: 30, hi: 90, main: ["calves"], help: ["forearm", "quadriceps"], avoid: ["knee", "hip", "lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: 54, axial: false, impact: true, rare: true, need: "", easier: "", harder: "", start: "Ручки у бёдер, локти прижаты.", cues: ["Прыгай невысоко на носках", "Крути кистями", "Мягкое приземление"], mistake: "Высокие прыжки и жёсткие колени.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "jacks", name: "Прыжки ноги врозь", slot: "cond", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 30, hi: 60, main: ["calves", "front-deltoids"], help: ["quadriceps"], avoid: ["knee", "hip"], level: "novice", skill: 1, minAge: 14, maxAge: 54, axial: false, impact: true, rare: true, need: "", easier: "", harder: "", start: "Стопы вместе, руки вдоль тела.", cues: ["Прыгни, разводя ноги и поднимая руки", "Приземляйся мягко", "Держи ровный ритм"], mistake: "Топаешь на пятки.", breath: "Дыши ровно, не задерживай дыхание.", pics: 2, reviewedBy: null },
  { id: "high_knees", name: "Бег на месте с высоким коленом", slot: "cond", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["quadriceps"], help: ["calves", "abs"], avoid: ["knee", "hip"], level: "novice", skill: 1, minAge: 14, maxAge: 54, axial: false, impact: true, rare: true, need: "", easier: "", harder: "", start: "Встань прямо, локти согнуты.", cues: ["Поднимай колени до пояса", "Приземляйся на носок", "Корпус ровный"], mistake: "Отклоняешься назад.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "climber", name: "Скалолаз", slot: "cond", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["abs"], help: ["front-deltoids", "quadriceps"], avoid: ["wrist", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Упор лёжа, плечи над кистями.", cues: ["Подтягивай колени к груди по очереди", "Таз не поднимай", "Держи ровный темп"], mistake: "Таз высоко, вес уходит с рук.", breath: "Дыши ровно, не задерживай дыхание.", pics: 2, reviewedBy: null },
  { id: "march", name: "Марш на месте", slot: "cond", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 40, hi: 90, main: ["quadriceps"], help: ["calves", "abs"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Встань прямо, при необходимости держись за опору.", cues: ["Поднимай колено до удобной высоты", "Ставь стопу мягко", "Работай руками"], mistake: "Сутулишься.", breath: "Дыши ровно, не задерживай дыхание.", pics: 0, reviewedBy: null },
  { id: "inchworm", name: "Гусеница", slot: "cond", places: ["gym", "home", "outdoor"], equip: [[]], load: "body", unit: "rep", weighted: false, lo: 5, hi: 12, main: ["abs", "front-deltoids"], help: ["hamstring"], avoid: ["wrist", "shoulder", "lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Встань прямо, наклонись и поставь ладони на пол.", cues: ["Дойди руками до планки", "Держи поясницу", "Вернись к стопам и встань"], mistake: "Провисает поясница.", breath: "Дыши в ритме движения, не задерживай дыхание. Сбилось дыхание: сделай паузу.", pics: 2, reviewedBy: null },
  { id: "box_jump", name: "Запрыгивание на тумбу", slot: "cond", places: ["gym"], equip: [["bench"]], load: "body", unit: "rep", weighted: false, lo: 4, hi: 8, main: ["quadriceps", "gluteal"], help: ["calves"], avoid: ["knee", "hip", "lower_back"], level: "inter", skill: 3, minAge: 16, maxAge: 54, axial: false, impact: true, rare: true, need: "", easier: "", harder: "", start: "Встань в полушаге от устойчивой тумбы.", cues: ["Замах руками и прыжок", "Приземлись всей стопой в полуприсед", "Сходи шагом, не спрыгивай"], mistake: "Слишком высокая тумба.", breath: "Дыши в ритме движения, не задерживай дыхание. Сбилось дыхание: сделай паузу.", pics: 2, reviewedBy: null },
  { id: "thruster", name: "Трастер", slot: "cond", places: ["gym"], equip: [["barbell"]], load: "barbell", unit: "rep", weighted: true, lo: 6, hi: 12, main: ["quadriceps", "front-deltoids"], help: ["gluteal", "triceps"], avoid: ["knee", "shoulder", "lower_back", "wrist"], level: "inter", skill: 3, minAge: 16, maxAge: null, axial: true, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гриф на передних дельтах, стопы на ширине плеч.", cues: ["Глубокий присед с прямым корпусом", "На подъёме сразу выжми штангу", "Опускай на плечи и повторяй"], mistake: "Жим начинается раньше, чем встал.", breath: "Дыши в ритме движения, не задерживай дыхание. Сбилось дыхание: сделай паузу.", pics: 2, reviewedBy: null },
  { id: "thruster_db", name: "Присед с жимом гантелей", slot: "cond", places: ["gym", "home"], equip: [["dumbbells"], ["kettlebell"]], load: "pair", unit: "rep", weighted: true, lo: 8, hi: 15, main: ["quadriceps", "front-deltoids"], help: ["gluteal", "triceps"], avoid: ["knee", "shoulder", "lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Гантели у плеч, стопы на ширине плеч.", cues: ["Присядь, локти впереди", "Встань и выжми гантели", "Верни к плечам и повтори"], mistake: "Прогибаешься при жиме.", breath: "Дыши в ритме движения, не задерживай дыхание. Сбилось дыхание: сделай паузу.", pics: 0, reviewedBy: null },
  { id: "erg", name: "Гребной тренажёр, интервал", slot: "cond", places: ["gym"], equip: [["cardio"]], load: "time", unit: "sec", weighted: false, lo: 60, hi: 180, main: ["upper-back", "quadriceps"], help: ["hamstring", "biceps"], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Стопы закреплены, спина прямая, руки вытянуты.", cues: ["Сначала ноги, потом корпус, потом руки", "Обратно в обратном порядке", "Ровный темп"], mistake: "Тянешь руками до толчка ногами.", breath: "Дыши ровно, не задерживай дыхание.", pics: 2, reviewedBy: null },
  { id: "bike", name: "Велотренажёр, интервал", slot: "cond", places: ["gym"], equip: [["cardio"]], load: "time", unit: "sec", weighted: false, lo: 60, hi: 180, main: ["quadriceps"], help: ["gluteal", "calves"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Седло на высоте таза, внизу колено чуть согнуто.", cues: ["Держи темп, при котором трудно говорить", "Затем минуту крути легко", "Плечи расслаблены"], mistake: "Седло слишком низко, и болят колени.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "one_leg", name: "Стойка на одной ноге", slot: "balance", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 15, hi: 45, main: ["gluteal"], help: ["calves", "obliques"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Встань рядом с опорой, например со стулом.", cues: ["Подними одну ногу", "Смотри в одну точку", "Легко: убери руку с опоры или закрой глаза"], mistake: "Таз заваливается в сторону.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "heel_toe", name: "Ходьба пятка к носку", slot: "balance", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 60, main: ["calves"], help: ["gluteal", "obliques"], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Встань у стены, одна стопа точно перед другой.", cues: ["Ставь пятку вплотную к носку", "Взгляд вперёд", "При необходимости касайся стены"], mistake: "Смотришь под ноги и спешишь.", breath: "Дыши ровно, не задерживай дыхание.", pics: 1, reviewedBy: null },
  { id: "cat_cow", name: "Кошка-корова", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["lower-back"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "На четвереньках, ладони под плечами.", cues: ["На выдохе округли спину", "На вдохе мягко прогнись", "Двигайся всей спиной"], mistake: "Работает только шея.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "wgs", name: "Выпад с раскрытием груди", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["gluteal", "quadriceps"], help: [], avoid: ["wrist", "knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Глубокий выпад, ладони на полу внутри стопы.", cues: ["Опусти локоть к полу", "Подними ту же руку к потолку", "По нескольку раз на сторону"], mistake: "Колено задней ноги падает рывком.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 2, reviewedBy: null },
  { id: "hip_flexor", name: "Растяжка передней поверхности бедра", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["quadriceps"], help: [], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Стоя на одном колене на мягком.", cues: ["Подкрути таз и сожми ягодицу", "Чуть подайся вперёд", "Держи и дыши, на каждую ногу"], mistake: "Прогибаешься в пояснице.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "switch90", name: "Повороты бёдер сидя", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["gluteal"], help: [], avoid: ["knee", "hip"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Сидя, колени согнуты и разведены, руки за спиной.", cues: ["Переводи колени из стороны в сторону", "Двигайся плавно", "Спина прямая"], mistake: "Давишь коленом через боль.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 2, reviewedBy: null },
  { id: "thread", name: "Нитка в иголку", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["upper-back", "back-deltoids"], help: [], avoid: ["neck"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "На четвереньках.", cues: ["Проведи руку под собой и опусти плечо", "Дыши и тянись", "На каждую сторону"], mistake: "Таз уходит в сторону.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "leg_swing", name: "Махи ногой вперёд и назад", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["hamstring"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Рука на опоре, корпус ровный.", cues: ["Плавно качай прямой ногой", "Амплитуда растёт постепенно", "На каждую ногу"], mistake: "Рывки и прогиб спины.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 2, reviewedBy: null },
  { id: "child", name: "Поза ребёнка", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["upper-back"], help: [], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "На коленях, таз на пятках.", cues: ["Вытяни руки вперёд", "Опусти грудь к полу", "Дыши животом"], mistake: "Плечи прижаты к ушам.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "door_chest", name: "Растяжка груди в дверях", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["chest"], help: [], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Предплечья на косяках, локти на уровне плеч.", cues: ["Шагни вперёд до мягкого натяжения", "Рёбра вниз", "Дыши"], mistake: "Провисаешь на плечах.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "pigeon", name: "Поза голубя", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["gluteal"], help: [], avoid: ["knee", "hip"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Передняя голень на полу, задняя нога вытянута.", cues: ["Таз ровный", "Наклонись вперёд до натяжения", "На каждую сторону"], mistake: "Боль в колене. Прекрати и замени.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "quad_lie", name: "Растяжка бедра лёжа на боку", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["quadriceps"], help: [], avoid: ["knee"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на боку, держи стопу верхней ноги.", cues: ["Пятка к ягодице", "Колени вместе", "На каждую ногу"], mistake: "Прогибаешь поясницу.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "fold", name: "Наклон сидя к стопам", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["hamstring"], help: [], avoid: ["lower_back"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Сидя, ноги прямые.", cues: ["Тянись грудью вперёд", "Спина длинная", "Без рывков"], mistake: "Тянешься головой к коленям.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "ham_wall", name: "Растяжка задней поверхности у стены", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["hamstring"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, нога на стене или дверном косяке.", cues: ["Выпрями колено до натяжения", "Таз на полу", "На каждую ногу"], mistake: "Таз отрывается от пола.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "calf_stretch", name: "Растяжка икры", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["calves"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Одна нога сзади, пятка на полу, руки на стене.", cues: ["Подайся вперёд", "Заднее колено прямое", "На каждую ногу"], mistake: "Пятка отрывается.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "cobra", name: "Кобра", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["abs"], help: [], avoid: ["lower_back", "wrist"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на животе, ладони у груди.", cues: ["Подними грудь, таз на полу", "Плечи вниз", "Дыши"], mistake: "Задираешь голову.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "down_dog", name: "Собака мордой вниз", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["hamstring", "calves"], help: [], avoid: ["wrist", "shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Упор лёжа, подними таз вверх.", cues: ["Толкай пол руками", "Колени можно согнуть", "Тяни пятки вниз"], mistake: "Круглая спина.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "twist_lie", name: "Скручивание лёжа", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["obliques"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, руки в стороны.", cues: ["Опусти согнутое колено через себя", "Плечи на полу", "На каждую сторону"], mistake: "Плечо отрывается.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "lat_bench", name: "Растяжка широчайших от опоры", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["upper-back"], help: [], avoid: ["shoulder"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "На коленях перед скамьёй или стулом, локти на нём.", cues: ["Опусти грудь между рук", "Рёбра вниз", "Дыши"], mistake: "Прогиб в пояснице.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "cross_sh", name: "Растяжка задней дельты", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["back-deltoids"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Встань прямо, рука поперёк груди.", cues: ["Прижми руку другой рукой", "Плечо вниз", "На каждую сторону"], mistake: "Поднимаешь плечо.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "happy", name: "Поза счастливого ребёнка", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["abductor", "gluteal"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Лёжа на спине, держи стопы руками.", cues: ["Тяни колени к подмышкам", "Таз на полу", "Дыши"], mistake: "Голова запрокинута.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "frog_st", name: "Растяжка «лягушка»", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["abductor"], help: [], avoid: ["knee", "hip"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "На четвереньках, колени широко.", cues: ["Медленно отводи таз назад", "Предплечья на полу", "Без боли в паху"], mistake: "Слишком глубоко сразу.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "torso_tw", name: "Повороты корпуса стоя", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["obliques"], help: [], avoid: [], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Стопы на ширине плеч, руки перед собой.", cues: ["Поворачивай грудь и плечи", "Стопы на месте", "Плавно"], mistake: "Резкие рывки.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "deep_hold", name: "Глубокий присед с удержанием", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["gluteal", "abductor"], help: [], avoid: ["knee", "hip"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Стопы чуть шире плеч.", cues: ["Опустись как можно ниже, пятки на полу", "Локтями раздвинь колени", "Можно держаться за опору"], mistake: "Пятки отрываются.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null },
  { id: "neck", name: "Растяжка боковой поверхности шеи", slot: "mob", places: ["gym", "home", "outdoor"], equip: [[]], load: "time", unit: "sec", weighted: false, lo: 20, hi: 45, main: ["trapezius"], help: [], avoid: ["neck"], level: "novice", skill: 1, minAge: 14, maxAge: null, axial: false, impact: false, rare: true, need: "", easier: "", harder: "", start: "Сидя или стоя, плечи опущены.", cues: ["Наклони голову к плечу", "Рукой лишь слегка помогай", "На каждую сторону"], mistake: "Тянешь голову силой.", breath: "Дыши спокойно и глубоко, на выдохе чуть увеличивай амплитуду. Боли быть не должно, только мягкое натяжение.", pics: 1, reviewedBy: null }
];

// data/programs.json
var programs_default = [
  { id: "mcr_full", name: "Всё тело, база", kind: "mcrobert", tagline: "Одна короткая схема на всё тело, повторяем через 2–3 дня", who: "Начинающим и тем, кто возвращается: часто повторяешь одни и те же движения и быстро учишь технику.", how: "Восемь движений, по 1–2 рабочих подхода. Вес растёт маленькими шагами.", cites: ["mcr_templates", "mcr_books"], per_week: [2], mode: "cycle", weeks: 16, sessions: [{ name: "Всё тело", slots: [{ slot: "squat", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 1, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "rdl", soft: [] }, { slot: "vpress", sets: 1, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 1, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 1, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 1, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 2, strength: 1, recomp: 3, cut: 3, health: 3 }, exp: { novice: 3, inter: 1, adv: 0 }, style: "brief", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [180, 90], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "По мотивам открытых пересказов и интервью Стюарта Макроберта. Подходы и повторы подобраны приложением." },
  { id: "mcr_split2", name: "Две разные тренировки", kind: "mcrobert", tagline: "Классика «Думай! 2»: присед и жим в один день, тяга и плечи в другой", who: "Тем, кто уже освоил технику и хочет расти без жизни в зале.", how: "Каждое большое движение раз в неделю, рядом мелкая работа на икры, корпус, хват и плечевой сустав.", cites: ["mcr_templates", "mcr_interview"], per_week: [2], mode: "cycle", weeks: 20, sessions: [{ name: "Присед и жим", slots: [{ slot: "squat", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 1, lo: 10, hi: 15, main: false, opt: true, alt: true, prefer: "hyper", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "grip", sets: 1, lo: 20, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Тяга и плечи", slots: [{ slot: "hinge", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 1, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "rotator", sets: 1, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, strength: 2, recomp: 2, cut: 3, health: 2 }, exp: { novice: 1, inter: 3, adv: 2 }, style: "brief", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [210, 100], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "По мотивам открытых пересказов и интервью Стюарта Макроберта. Подходы и повторы подобраны приложением." },
  { id: "mcr_core6", name: "Шесть главных движений", kind: "mcrobert", tagline: "Становая, жим и тяга. Потом присед, подтягивания и жим вверх", who: "Тем, кому важна сила в базовых движениях и нужен запас сил на работу или спорт.", how: "По три больших движения в день и одно-два лёгких по желанию.", cites: ["mcr_interview"], per_week: [2], mode: "cycle", weeks: 16, sessions: [{ name: "Становая и жим", slots: [{ slot: "hinge", sets: 2, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Присед и верх", slots: [{ slot: "squat", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 1, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 2, strength: 3, recomp: 1, cut: 2, health: 1 }, exp: { novice: 1, inter: 3, adv: 2 }, style: "brief", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [240, 100], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "По мотивам открытых пересказов и интервью Стюарта Макроберта. Подходы и повторы подобраны приложением." },
  { id: "mcr_super", name: "Сверхкороткая", kind: "mcrobert", tagline: "По три упражнения дважды в неделю, ничего лишнего", who: "Тем, у кого мало времени, сна или сил: тяжёлая работа, стресс, долгий застой.", how: "Присед, жим и тяга в один день. Становая, жим и подтягивания в другой.", cites: ["mcr_templates", "mcr_books"], per_week: [2], mode: "cycle", weeks: 16, sessions: [{ name: "День 1", slots: [{ slot: "squat", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "dips", soft: [] }, { slot: "hpull", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "День 2", slots: [{ slot: "hinge", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ipress", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "incline_bb", soft: [] }, { slot: "vpull", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }] }], goals: { mass: 2, strength: 2, recomp: 2, cut: 2, health: 2 }, exp: { novice: 1, inter: 2, adv: 2 }, style: "brief", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [210, 90], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "По мотивам открытых пересказов и интервью Стюарта Макроберта. Подходы и повторы подобраны приложением." },
  { id: "mcr_pushpull", name: "Низ с тягой и жимы", kind: "mcrobert", tagline: "Сокращённая схема «тяни-толкай»", who: "Тем, кому удобно отделить ноги и спину от жимов: плечи отдыхают целую неделю.", how: "Между двумя тренировками 3–4 дня.", cites: ["mcr_templates"], per_week: [2], mode: "cycle", weeks: 16, sessions: [{ name: "Ноги и спина", slots: [{ slot: "squat", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "rdl", soft: [] }, { slot: "vpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Жимы и пресс", slots: [{ slot: "hpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "dips", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 2, strength: 2, recomp: 2, cut: 2, health: 1 }, exp: { novice: 1, inter: 2, adv: 2 }, style: "brief", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [210, 90], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "По мотивам открытых пересказов и интервью Стюарта Макроберта. Подходы и повторы подобраны приложением." },
  { id: "mcr_split3", name: "Три коротких дня", kind: "mcrobert", tagline: "Низ, мелкие мышцы и жимы разнесены по трём дням", who: "Тем, у кого есть три дня, но всего 30–45 минут на каждый.", how: "Тяжёлых дней два, между ними лёгкий: корпус, хват, руки и плечевой сустав.", cites: ["mcr_templates"], per_week: [3], mode: "cycle", weeks: 16, sessions: [{ name: "Ноги и спина", slots: [{ slot: "squat", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "rdl", soft: [] }, { slot: "vpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Лёгкий день", slots: [{ slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 1, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "rotator", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "grip", sets: 1, lo: 20, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Жимы", slots: [{ slot: "hpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }] }], goals: { mass: 2, strength: 2, recomp: 2, cut: 2, health: 2 }, exp: { novice: 1, inter: 2, adv: 1 }, style: "brief", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [210, 75], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, short: true, reviewedBy: null, origin: "По мотивам открытых пересказов и интервью Стюарта Макроберта. Подходы и повторы подобраны приложением." },
  { id: "mcr_alt3", name: "Через день A и B", kind: "mcrobert", tagline: "Два комплекса чередуются три раза в неделю", who: "Тем, кто хорошо спит и быстро восстанавливается: каждая группа получает нагрузку три раза за две недели.", how: "Автор советует жить в таком ритме 2–3 месяца, затем вернуться к двум дням.", cites: ["mcr_ironman"], per_week: [3], mode: "cycle", weeks: 12, sessions: [{ name: "Низ", slots: [{ slot: "squat", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "rdl", soft: [] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 1, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Верх", slots: [{ slot: "hpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "dips", soft: [] }, { slot: "vpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rotator", sets: 1, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 2, strength: 2, recomp: 2, cut: 2, health: 2 }, exp: { novice: 1, inter: 2, adv: 1 }, style: "brief", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 2, gentle: false, deload_every: 0, rest: [180, 80], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "По мотивам открытых пересказов и интервью Стюарта Макроберта. Подходы и повторы подобраны приложением." },
  { id: "mcr_varied", name: "Всё тело, два набора упражнений", kind: "mcrobert", tagline: "Дважды в неделю всё тело, но движения разные", who: "Тем, у кого есть полный зал и быстро устают суставы от одинаковой нагрузки.", how: "Один день со свободным весом, второй мягче для спины.", cites: ["mcr_ironman"], per_week: [2], mode: "cycle", weeks: 12, sessions: [{ name: "Свободный вес", slots: [{ slot: "squat", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 1, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "rdl", soft: [] }, { slot: "hpress", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "dips", soft: [] }, { slot: "vpull", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 1, lo: 6, hi: 10, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rotator", sets: 1, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Мягче для спины", slots: [{ slot: "squat", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: true, prefer: "leg_press", soft: [] }, { slot: "hinge", sets: 1, lo: 10, hi: 15, main: false, opt: false, alt: true, prefer: "hyper", soft: [] }, { slot: "hpress", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: true, prefer: "db_bench", soft: [] }, { slot: "hpull", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "db_row", soft: [] }, { slot: "vpress", sets: 1, lo: 8, hi: 12, main: false, opt: false, alt: true, prefer: "db_press", soft: [] }, { slot: "calf", sets: 1, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 1, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 2, strength: 1, recomp: 3, cut: 2, health: 2 }, exp: { novice: 1, inter: 3, adv: 1 }, style: "brief", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells"], min_recovery: 0, gentle: false, deload_every: 0, rest: [180, 90], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "По мотивам открытых пересказов и интервью Стюарта Макроберта. Подходы и повторы подобраны приложением." },
  { id: "mcr_squat20", name: "Присед на 20 повторов", kind: "mcrobert", tagline: "Шесть недель на массу: один подход приседа на 20", who: "Здоровым людям с опытом, которые едят и спят достаточно и хотят массу. Это самая тяжёлая схема в библиотеке.", how: "Один подход приседа с дыхательными паузами, остальное коротко. Вес растёт каждую тренировку.", cites: ["mcr_squat20", "mcr_books"], per_week: [2], mode: "cycle", weeks: 6, sessions: [{ name: "Двадцатка", slots: [{ slot: "squat", sets: 1, lo: 20, hi: 20, main: true, opt: false, alt: false, prefer: "squat", soft: [] }, { slot: "vpull", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 1, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "rdl", soft: [] }, { slot: "vpress", sets: 1, lo: 6, hi: 10, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, strength: 1 }, exp: { inter: 2, adv: 2 }, style: "brief", rir: 2, min_age: 18, max_age: 45, needs: ["barbell", "rack"], min_recovery: 2, gentle: false, deload_every: 0, rest: [240, 120], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "По мотивам открытых пересказов и интервью Стюарта Макроберта. Подходы и повторы подобраны приложением." },
  { id: "mod_start", name: "Мягкий старт", kind: "modern", tagline: "Две тренировки с большим запасом сил", who: "Если давно не тренировался, есть заболевание с разрешением врача или тебе больше 60.", how: "Устойчивые упражнения, запас 3–4 повтора, прибавляем сначала повторы.", cites: ["pelland", "robinson", "product"], per_week: [2], mode: "double", weeks: 8, sessions: [{ name: "Всё тело 1", slots: [{ slot: "squat", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "leg_press", soft: [] }, { slot: "hpress", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "press_machine", soft: [] }, { slot: "hpull", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "row_machine", soft: [] }, { slot: "glute", sets: 1, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 1, lo: 8, hi: 16, main: false, opt: true, alt: false, prefer: "dead_bug", soft: [] }] }, { name: "Всё тело 2", slots: [{ slot: "hinge", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "hyper", soft: [] }, { slot: "vpull", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "pulldown", soft: [] }, { slot: "vpress", sets: 1, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "db_press", soft: [] }, { slot: "lunge", sets: 1, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 1, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 1, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "bird_dog", soft: [] }] }], goals: { mass: 1, strength: 1, recomp: 2, cut: 2, health: 3 }, exp: { novice: 2 }, style: "any", rir: 3, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: true, deload_every: 0, rest: [120, 75], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "mod_min2", name: "Минимум времени", kind: "modern", tagline: "Две тренировки по 30–40 минут", who: "Занятым людям: берём объём, с которого начинается заметный эффект, и убираем остальное.", how: "Примерно 4 подхода на крупную группу в неделю, ближе к отказу.", cites: ["pelland", "robinson", "singer"], per_week: [2], mode: "double", weeks: 10, sessions: [{ name: "Коротко 1", slots: [{ slot: "squat", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 1, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Коротко 2", slots: [{ slot: "hinge", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 1, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 1, strength: 1, recomp: 2, cut: 2, health: 3 }, exp: { novice: 2, inter: 2, adv: 1 }, style: "any", rir: 1, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 8, rest: [105, 60], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, short: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "mod_lp3", name: "Линейная сила 3×5", kind: "modern", tagline: "Вес прибавляется почти каждую тренировку", who: "Новичкам со штангой, у которых цель сила и есть три дня.", how: "Две тренировки чередуются через день. Застрял три раза подряд: шаг назад на 10%.", cites: ["linear", "pelland"], per_week: [3], mode: "linear", weeks: 12, sessions: [{ name: "Присед и жим", slots: [{ slot: "squat", sets: 3, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "bench", soft: [] }, { slot: "hpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Присед и тяга", slots: [{ slot: "squat", sets: 3, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 3, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "press", soft: [] }, { slot: "hinge", sets: 1, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "deadlift", soft: [] }, { slot: "vpull", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }] }], goals: { strength: 3, mass: 1, recomp: 1 }, exp: { novice: 3 }, style: "any", rir: 2, min_age: 16, max_age: 55, needs: ["barbell", "rack", "bench"], min_recovery: 1, gentle: false, deload_every: 0, rest: [180, 90], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "mod_full3", name: "Всё тело трижды", kind: "modern", tagline: "Каждая мышца получает стимул 2–3 раза в неделю", who: "Самый универсальный вариант для роста мышц с тремя днями в неделю.", how: "Три разных набора упражнений, основная зона 6–15 повторов, запас 1–2.", cites: ["pelland", "robinson", "ramos"], per_week: [3], mode: "double", weeks: 10, sessions: [{ name: "Всё тело A", slots: [{ slot: "squat", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Всё тело B", slots: [{ slot: "hinge", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "leg_ext", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["tri_over_cable"] }, { slot: "calf", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Всё тело C", slots: [{ slot: "squat", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "ipress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: true, prefer: "", soft: ["cable_row_one"] }, { slot: "ham", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rear", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["cable_rear"] }, { slot: "biceps", sets: 1, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["curl_hammer_cable"] }, { slot: "triceps", sets: 1, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, strength: 1, recomp: 3, cut: 3, health: 2 }, exp: { novice: 3, inter: 3, adv: 1 }, style: "volume", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 1, gentle: false, deload_every: 7, rest: [135, 75], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "mod_dup3", name: "Тяжело, средне, легко", kind: "modern", tagline: "Три дня с разными повторами", who: "Тем, кто хочет и силу, и мышцы, и уже перестал расти на одинаковых подходах.", how: "Один день 4–6 повторов, второй 8–12, третий 12–20. Веса для каждого дня считаются отдельно.", cites: ["pelland", "robinson"], per_week: [3], mode: "double", weeks: 10, sessions: [{ name: "Тяжёлый", slots: [{ slot: "squat", sets: 3, lo: 4, hi: 6, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 4, hi: 6, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 6, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Средний", slots: [{ slot: "hinge", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["tri_over_cable"] }] }, { name: "Лёгкий", slots: [{ slot: "squat", sets: 2, lo: 12, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 12, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "hpull", sets: 2, lo: 12, hi: 15, main: false, opt: false, alt: true, prefer: "", soft: [] }, { slot: "ham", sets: 2, lo: 12, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 3, lo: 15, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["lat_raise_cable"] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 2, strength: 3, recomp: 2, cut: 1 }, exp: { inter: 3, adv: 2 }, style: "volume", rir: 2, min_age: 18, max_age: 60, needs: ["dumbbells|barbell"], min_recovery: 1, gentle: false, deload_every: 6, rest: [165, 75], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "mod_wave", name: "Силовая волна 5/3/1", kind: "modern", tagline: "Проценты от твоего максимума, волна по неделям", who: "Опытным людям со штангой, которым нужна сила и надоело упираться в один вес.", how: "Три недели нарастания, четвёртая легче. В последнем подходе оставляй 1–2 повтора.", cites: ["wendler", "pelland"], per_week: [4, 3], mode: "wave", weeks: 16, sessions: [{ name: "Присед", slots: [{ slot: "squat", sets: 3, lo: 3, hi: 5, main: true, opt: false, alt: false, prefer: "squat", soft: [] }, { slot: "squat", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: true, prefer: "leg_press", soft: [] }, { slot: "ham", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 3, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Жим лёжа", slots: [{ slot: "hpress", sets: 3, lo: 3, hi: 5, main: true, opt: false, alt: false, prefer: "bench", soft: [] }, { slot: "hpull", sets: 4, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ipress", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: true, prefer: "incline_db", soft: [] }, { slot: "biceps", sets: 3, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Становая", slots: [{ slot: "hinge", sets: 3, lo: 3, hi: 5, main: true, opt: false, alt: false, prefer: "deadlift", soft: [] }, { slot: "lunge", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "leg_raise", soft: [] }] }, { name: "Жим стоя", slots: [{ slot: "vpress", sets: 3, lo: 3, hi: 5, main: true, opt: false, alt: false, prefer: "press", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: true, prefer: "", soft: [] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["lat_raise_cable"] }, { slot: "triceps", sets: 3, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["tri_over_cable"] }] }], goals: { strength: 3, mass: 1 }, exp: { inter: 1, adv: 3 }, style: "volume", rir: 2, min_age: 18, max_age: 60, needs: ["barbell", "rack", "bench"], min_recovery: 1, gentle: false, deload_every: 0, rest: [195, 90], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "mod_ul4", name: "Верх и низ, 4 дня", kind: "modern", tagline: "Две тренировки верха и две низа", who: "Опыт от полугода, четыре дня в неделю и цель набрать мышцы.", how: "Первый круг тяжелее, второй на больше повторов.", cites: ["pelland", "robinson", "singer"], per_week: [4], mode: "double", weeks: 10, sessions: [{ name: "Верх, сила", slots: [{ slot: "hpress", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Низ, сила", slots: [{ slot: "squat", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "rdl", soft: [] }, { slot: "leg_ext", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 3, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Верх, объём", slots: [{ slot: "ipress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "hpull", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: true, prefer: "", soft: ["cable_row_one"] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["lat_raise_cable"] }, { slot: "fly", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["fly_cable"] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["curl_hammer_cable"] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["tri_over_cable"] }] }, { name: "Низ, объём", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "glute", sets: 3, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lunge", sets: 2, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 3, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, strength: 2, recomp: 3, cut: 2, health: 1 }, exp: { novice: 0, inter: 3, adv: 3 }, style: "volume", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 1, gentle: false, deload_every: 6, rest: [135, 75], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "mod_ulppl5", name: "Пять дней на массу", kind: "modern", tagline: "Верх, низ, затем жимы, тяги и ноги", who: "Опыт больше двух лет, отличное восстановление и пять свободных дней.", how: "Высокий объём, каждая группа дважды в неделю.", cites: ["pelland", "robinson", "bell"], per_week: [5], mode: "double", weeks: 8, sessions: [{ name: "Верх", slots: [{ slot: "hpress", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Низ", slots: [{ slot: "squat", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "rdl", soft: [] }, { slot: "leg_ext", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 3, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Жимы", slots: [{ slot: "ipress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: true, prefer: "", soft: [] }, { slot: "fly", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["fly_cable"] }, { slot: "lat_raise", sets: 4, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["lat_raise_cable"] }, { slot: "triceps", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["tri_over_cable"] }] }, { name: "Тяги", slots: [{ slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: ["cable_row_one"] }, { slot: "rear", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["cable_rear"] }, { slot: "biceps", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["curl_hammer_cable"] }] }, { name: "Ноги", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "ham", sets: 3, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 3, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 3, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 3, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, strength: 1, recomp: 2, cut: 1 }, exp: { adv: 3 }, style: "volume", rir: 2, min_age: 18, max_age: 55, needs: [], min_recovery: 2, gentle: false, deload_every: 5, rest: [120, 70], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "mod_cable", name: "Кроссовер, всё тело", kind: "modern", tagline: "Три дня, почти весь верх на тросах", who: "Тем, кто любит кроссовер, бережёт спину или тренируется в зале, где штанга вечно занята.", how: "Трос держит нагрузку по всей амплитуде и легко ставится под твой рост. Ноги остаются на больших движениях.", cites: ["haugen", "maeo", "pelland"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Кроссовер A", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["cable_press"] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["cable_row"] }, { slot: "lat_raise", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["lat_raise_cable"] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["tri_over_cable"] }, { slot: "side", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["pallof"] }] }, { name: "Кроссовер B", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["pull_through"] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["pulldown_close"] }, { slot: "fly", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["fly_cable"] }, { slot: "rear", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["cable_rear"] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["curl_hammer_cable"] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Кроссовер C", slots: [{ slot: "squat", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["cable_row_one"] }, { slot: "hpress", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "glute", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["kick_cable"] }, { slot: "vpull", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["straight_pull"] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["crunch_cable"] }] }], goals: { mass: 2, recomp: 2, cut: 2, health: 2 }, exp: { novice: 2, inter: 2, adv: 1 }, style: "volume", rir: 2, min_age: 14, max_age: 90, needs: ["cable"], min_recovery: 0, gentle: false, deload_every: 8, rest: [120, 70], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "mod_body", name: "Своё тело", kind: "modern", tagline: "Без оборудования: от простого варианта к сложному", who: "Дома, в поездке или на площадке.", how: "Набираешь верх диапазона и переходишь на следующую ступень упражнения.", cites: ["plotkin", "robinson", "pelland"], per_week: [3, 2, 4], mode: "double", weeks: 10, sessions: [{ name: "Всё тело 1", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 5, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 2, lo: 15, hi: 25, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 20, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Всё тело 2", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 3, lo: 5, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lunge", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 15, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 2, strength: 1, recomp: 3, cut: 3, health: 3 }, exp: { novice: 3, inter: 2, adv: 2 }, style: "any", rir: 1, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 8, rest: [105, 60], sex: "any", places: [], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_gym_start", name: "Первый зал", kind: "modern", tagline: "Спокойный вход: тренажёры и простые движения", who: "Женщинам, которые начинают в зале или вернулись после паузы.", how: "Два-три занятия на всё тело, чуть больше работы на ноги и ягодицы, запас 3 повтора.", cites: ["sexes", "pelland", "robinson"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Старт A", slots: [{ slot: "squat", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["leg_press"] }, { slot: "hpress", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["press_machine", "knee_pushup"] }, { slot: "hpull", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["row_machine", "cable_row"] }, { slot: "glute", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["db_thrust"] }, { slot: "abs", sets: 2, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["dead_bug"] }] }, { name: "Старт B", slots: [{ slot: "hinge", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_rdl"] }, { slot: "vpull", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["pulldown", "assist_pull"] }, { slot: "lunge", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["stepup_bw"] }, { slot: "glute", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["abd_machine"] }, { slot: "vpress", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["db_press"] }, { slot: "side", sets: 2, lo: 15, hi: 40, main: false, opt: true, alt: false, prefer: "", soft: ["side_plank"] }] }], goals: { mass: 2, recomp: 3, cut: 3, health: 3, strength: 1 }, exp: { novice: 3 }, style: "any", rir: 3, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [105, 60], sex: "f", places: ["gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_glute3", name: "Ягодицы и ноги, 3 дня", kind: "modern", tagline: "Три дня с акцентом на ягодицы, верх в поддержке", who: "Женщинам с опытом от полугода, которым важны ягодицы и ноги.", how: "Каждый день одно тяжёлое движение на ягодицы: мост, тяга, присед. В исследовании мост и присед растили ягодицы одинаково, поэтому берём оба.", cites: ["glutes", "sexes", "pelland", "robinson"], per_week: [3], mode: "double", weeks: 10, sessions: [{ name: "Мост и толчок", slots: [{ slot: "glute", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["hip_thrust", "smith_thrust", "bridge_bb", "db_thrust"] }, { slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["leg_press"] }, { slot: "hpress", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 2, lo: 15, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["abd_machine", "band_walk", "clam"] }] }, { name: "Задняя линия", slots: [{ slot: "hinge", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["rdl", "db_rdl"] }, { slot: "lunge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["lunge_db"] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["leg_curl_seat", "leg_curl"] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Присед и насос", slots: [{ slot: "squat", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["squat", "smith_squat", "goblet"] }, { slot: "glute", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["kick_cable", "thrust_one"] }, { slot: "vpress", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lunge", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["stepup_db"] }, { slot: "lat_raise", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, recomp: 3, cut: 2, strength: 1, health: 1 }, exp: { inter: 3, adv: 2, novice: 1 }, style: "volume", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells|barbell|smith|cable"], min_recovery: 1, gentle: false, deload_every: 7, rest: [135, 70], sex: "f", places: ["gym"], focus: ["glutes", "legs"], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_ul4", name: "Женский верх и низ", kind: "modern", tagline: "Два дня низ, два дня верх, больше подходов на ягодицы", who: "Женщинам с опытом и четырьмя днями в неделю.", how: "Низ получает на треть больше подходов, верх держит осанку, плечи и руки.", cites: ["sexes", "glutes", "pelland", "robinson"], per_week: [4], mode: "double", weeks: 10, sessions: [{ name: "Низ, ягодицы", slots: [{ slot: "glute", sets: 4, lo: 6, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["hip_thrust", "smith_thrust", "db_thrust"] }, { slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["leg_press", "hack"] }, { slot: "lunge", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 2, lo: 15, hi: 25, main: false, opt: true, alt: false, prefer: "", soft: ["abd_machine", "clam_band", "clam"] }] }, { name: "Верх, спина", slots: [{ slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["tri_over_cable"] }] }, { name: "Низ, ноги", slots: [{ slot: "squat", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["squat", "smith_squat", "goblet"] }, { slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["rdl", "db_rdl"] }, { slot: "glute", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["kick_cable", "thrust_one"] }, { slot: "calf", sets: 3, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 3, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Верх, плечи", slots: [{ slot: "vpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: ["cable_row_one"] }, { slot: "ipress", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rear", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["cable_rear", "rear_machine"] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, recomp: 3, cut: 2, strength: 1 }, exp: { inter: 3, adv: 3 }, style: "volume", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells|barbell|smith|cable"], min_recovery: 1, gentle: false, deload_every: 6, rest: [130, 70], sex: "f", places: ["gym"], focus: ["glutes", "legs"], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_glute4", name: "Ягодицы, 4 дня", kind: "modern", tagline: "Высокий объём на ягодицы, короткий верх", who: "Опытным женщинам с хорошим восстановлением.", how: "Четыре дня: тяжёлый мост, тяга, присед и лёгкий насосный день.", cites: ["glutes", "pelland", "robinson"], per_week: [4], mode: "double", weeks: 8, sessions: [{ name: "Тяжёлый мост", slots: [{ slot: "glute", sets: 4, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["hip_thrust", "smith_thrust", "bridge_bb"] }, { slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["leg_press"] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 3, lo: 15, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["abd_machine", "band_walk"] }] }, { name: "Тяга", slots: [{ slot: "hinge", sets: 4, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["rdl", "sumo_dl", "db_rdl"] }, { slot: "ham", sets: 3, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Присед", slots: [{ slot: "squat", sets: 4, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["squat", "smith_squat", "hack"] }, { slot: "lunge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["bulgarian", "lunge_db"] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Насос", slots: [{ slot: "glute", sets: 3, lo: 12, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["kick_cable", "thrust_one"] }, { slot: "hinge", sets: 3, lo: 12, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["hyper", "pull_through"] }, { slot: "vpress", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 2, lo: 15, hi: 25, main: false, opt: true, alt: false, prefer: "", soft: ["clam_band", "side_leg"] }] }], goals: { mass: 3, recomp: 2 }, exp: { adv: 3, inter: 1 }, style: "volume", rir: 2, min_age: 18, max_age: 55, needs: ["barbell|smith"], min_recovery: 2, gentle: false, deload_every: 5, rest: [140, 70], sex: "f", places: ["gym"], focus: ["glutes"], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_lean3", name: "Стройность и тонус", kind: "modern", tagline: "Всё тело трижды, короткий отдых и немного выносливости", who: "Женщинам, которые худеют и хотят сохранить мышцы.", how: "Силовые удерживают мышцы, короткий интервал в конце добавляет расход. Вес тела решает питание, поэтому изнурять себя незачем.", cites: ["sexes", "iversen", "who"], per_week: [3], mode: "double", weeks: 10, sessions: [{ name: "Тонус A", slots: [{ slot: "squat", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["goblet", "leg_press"] }, { slot: "hpull", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "cond", sets: 2, lo: 30, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: ["bike", "erg", "climber", "march"] }] }, { name: "Тонус B", slots: [{ slot: "hinge", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_rdl"] }, { slot: "vpull", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lunge", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Тонус C", slots: [{ slot: "glute", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_thrust", "hip_thrust"] }, { slot: "squat", sets: 2, lo: 12, hi: 20, main: true, opt: false, alt: true, prefer: "", soft: ["sumo_db"] }, { slot: "hpull", sets: 2, lo: 12, hi: 15, main: false, opt: false, alt: true, prefer: "", soft: [] }, { slot: "lat_raise", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "cond", sets: 2, lo: 30, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: ["bike", "erg", "march", "climber"] }] }], goals: { cut: 3, recomp: 3, health: 2, mass: 1 }, exp: { novice: 2, inter: 3, adv: 1 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells|cable|leg_press"], min_recovery: 0, gentle: false, deload_every: 0, rest: [90, 50], sex: "f", places: ["gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_strong3", name: "Женская сила", kind: "modern", tagline: "Штанга три раза в неделю: присед, жим, тяга", who: "Женщинам, которые хотят поднимать больше и не боятся штанги.", how: "Относительно своего уровня женщины растут в мышцах так же, как мужчины, поэтому правила прибавки те же. Шаг в жимах может быть меньше.", cites: ["sexes", "pelland", "loading"], per_week: [3], mode: "double", weeks: 12, sessions: [{ name: "Присед", slots: [{ slot: "squat", sets: 3, lo: 4, hi: 6, main: true, opt: false, alt: false, prefer: "", soft: ["squat"] }, { slot: "hpress", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["bench"] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: ["hip_thrust"] }] }, { name: "Тяга", slots: [{ slot: "hinge", sets: 3, lo: 4, hi: 6, main: true, opt: false, alt: false, prefer: "", soft: ["deadlift", "sumo_dl"] }, { slot: "vpress", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["press"] }, { slot: "vpull", sets: 3, lo: 6, hi: 10, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Лёгкий присед и жим", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["squat", "front_squat"] }, { slot: "hpress", sets: 3, lo: 8, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["bench", "db_bench"] }, { slot: "hinge", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: ["rdl"] }, { slot: "rear", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { strength: 3, mass: 2, recomp: 1 }, exp: { novice: 1, inter: 3, adv: 2 }, style: "any", rir: 2, min_age: 16, max_age: 60, needs: ["barbell", "rack", "bench"], min_recovery: 1, gentle: false, deload_every: 6, rest: [180, 90], sex: "f", places: ["gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_45", name: "Женщинам 45+", kind: "modern", tagline: "Сила, кости и равновесие два-три раза в неделю", who: "Женщинам старше 45: мышцы и кости с возрастом особенно нуждаются в нагрузке.", how: "Большие движения с запасом 2–3 повтора и упражнение на равновесие в каждой тренировке.", cites: ["who", "sexes", "pelland"], per_week: [3, 2], mode: "double", weeks: 12, sessions: [{ name: "Опора", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["leg_press", "goblet"] }, { slot: "hpress", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["press_machine", "db_bench"] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "balance", sets: 2, lo: 20, hi: 40, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Задняя линия", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["db_rdl", "hyper"] }, { slot: "vpull", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["bird_dog"] }, { slot: "balance", sets: 1, lo: 20, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: ["heel_toe"] }] }], goals: { health: 3, recomp: 3, cut: 2, mass: 1, strength: 1 }, exp: { novice: 3, inter: 3, adv: 1 }, style: "any", rir: 3, min_age: 45, max_age: 90, needs: [], min_recovery: 0, gentle: true, deload_every: 0, rest: [120, 75], sex: "f", places: ["gym", "home"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_back2", name: "Осанка и ягодицы, 2 дня", kind: "modern", tagline: "Две тренировки: спина, ягодицы, корпус", who: "Женщинам с сидячей работой и двумя свободными днями.", how: "Тяг больше, чем жимов, плюс ягодицы и глубокие мышцы корпуса.", cites: ["iversen", "pelland", "robinson"], per_week: [2], mode: "double", weeks: 10, sessions: [{ name: "Спина", slots: [{ slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rear", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["face_pull", "band_apart"] }, { slot: "abs", sets: 2, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["dead_bug"] }] }, { name: "Ягодицы", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "squat", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: true, prefer: "", soft: [] }, { slot: "hpress", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["bird_dog"] }] }], goals: { recomp: 3, health: 3, cut: 2, mass: 1 }, exp: { novice: 2, inter: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells|cable|bands|barbell|row_machine"], min_recovery: 0, gentle: false, deload_every: 0, rest: [100, 60], sex: "f", places: ["gym", "home"], focus: ["back", "glutes"], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_home_body", name: "Дома без ничего", kind: "modern", tagline: "Коврик и стул: ягодицы, корпус, руки", who: "Женщинам, которые начинают дома без оборудования.", how: "Повторы растут до верхней границы, затем движение усложняется. Лёгкая нагрузка тоже растит мышцы, если подход по-настоящему тяжёлый к концу.", cites: ["pushups", "plotkin", "robinson"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Дом A", slots: [{ slot: "squat", sets: 3, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["box_squat", "bw_squat", "split_bw"] }, { slot: "hpress", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["knee_pushup", "pushup", "incline_pushup"] }, { slot: "glute", sets: 3, lo: 12, hi: 25, main: true, opt: false, alt: false, prefer: "", soft: ["thrust_one"] }, { slot: "hpull", sets: 2, lo: 12, hi: 25, main: false, opt: false, alt: false, prefer: "", soft: ["prone_row"] }, { slot: "abs", sets: 2, lo: 8, hi: 16, main: false, opt: true, alt: false, prefer: "", soft: ["dead_bug"] }] }, { name: "Дом B", slots: [{ slot: "hinge", sets: 3, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["bridge1", "bridge"] }, { slot: "lunge", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["lunge_bw", "stepup_bw"] }, { slot: "vpull", sets: 2, lo: 10, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["snow_angel"] }, { slot: "glute", sets: 2, lo: 15, hi: 25, main: false, opt: false, alt: false, prefer: "", soft: ["kickback", "hydrant"] }, { slot: "side", sets: 2, lo: 15, hi: 40, main: false, opt: true, alt: false, prefer: "", soft: ["side_plank"] }] }, { name: "Дом C", slots: [{ slot: "glute", sets: 3, lo: 15, hi: 25, main: true, opt: false, alt: false, prefer: "", soft: ["frog", "clam"] }, { slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["split_bw", "bw_squat"] }, { slot: "triceps", sets: 2, lo: 6, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["close_pushup"] }, { slot: "side", sets: 2, lo: 8, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["superman"] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["rev_crunch"] }] }], goals: { recomp: 3, cut: 3, health: 3, mass: 2, strength: 1 }, exp: { novice: 3, inter: 2, adv: 1 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [75, 45], sex: "f", places: ["home"], focus: ["glutes"], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_home_db", name: "Дома с гантелями: ягодицы и ноги", kind: "modern", tagline: "Три дня с парой гантелей", who: "Женщинам, у которых дома есть гантели.", how: "Работа на одну ногу делает лёгкие гантели тяжёлыми.", cites: ["plotkin", "glutes", "pelland", "robinson"], per_week: [3], mode: "double", weeks: 10, sessions: [{ name: "Ягодицы", slots: [{ slot: "glute", sets: 3, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["db_thrust"] }, { slot: "lunge", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["lunge_db"] }, { slot: "hpull", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_row"] }, { slot: "glute", sets: 2, lo: 15, hi: 25, main: false, opt: true, alt: false, prefer: "", soft: ["side_leg", "clam"] }] }, { name: "Верх", slots: [{ slot: "hpress", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["floor_press", "db_bench"] }, { slot: "vpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["db_row2"] }, { slot: "lat_raise", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Ноги", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["bulgarian", "goblet"] }, { slot: "hinge", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["rdl_one", "kickstand", "db_rdl"] }, { slot: "squat", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["sumo_db"] }, { slot: "glute", sets: 2, lo: 12, hi: 25, main: false, opt: false, alt: false, prefer: "", soft: ["kickback"] }, { slot: "calf", sets: 2, lo: 12, hi: 25, main: false, opt: true, alt: false, prefer: "", soft: ["calf_db"] }] }], goals: { mass: 3, recomp: 3, cut: 3, health: 2, strength: 1 }, exp: { novice: 2, inter: 3, adv: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells|kettlebell"], min_recovery: 0, gentle: false, deload_every: 8, rest: [100, 60], sex: "f", places: ["home"], focus: ["glutes", "legs"], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_home_band", name: "Дома с резинками", kind: "modern", tagline: "Ягодицы, спина и плечи на резинках", who: "Женщинам, у которых из оборудования только резинки.", how: "По силе эластичное сопротивление в исследованиях не уступает обычным отягощениям. Для ног добавлены упражнения на одну ногу.", cites: ["bands", "robinson"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Резинки A", slots: [{ slot: "glute", sets: 3, lo: 12, hi: 25, main: true, opt: false, alt: false, prefer: "", soft: ["band_thrust", "band_bridge"] }, { slot: "hpull", sets: 3, lo: 12, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["band_row"] }, { slot: "squat", sets: 3, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["split_bw", "bw_squat"] }, { slot: "glute", sets: 2, lo: 12, hi: 24, main: false, opt: false, alt: false, prefer: "", soft: ["band_walk"] }, { slot: "vpress", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["band_press"] }] }, { name: "Резинки B", slots: [{ slot: "hinge", sets: 3, lo: 12, hi: 25, main: true, opt: false, alt: false, prefer: "", soft: ["band_rdl"] }, { slot: "vpull", sets: 3, lo: 12, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["band_pulldown"] }, { slot: "hpress", sets: 3, lo: 6, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["knee_pushup", "pushup"] }, { slot: "glute", sets: 2, lo: 12, hi: 25, main: false, opt: false, alt: false, prefer: "", soft: ["clam_band", "band_abd"] }, { slot: "rear", sets: 2, lo: 12, hi: 25, main: false, opt: true, alt: false, prefer: "", soft: ["band_apart"] }, { slot: "abs", sets: 2, lo: 8, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { recomp: 3, cut: 3, health: 3, mass: 2, strength: 1 }, exp: { novice: 3, inter: 2, adv: 1 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["bands"], min_recovery: 0, gentle: false, deload_every: 0, rest: [80, 45], sex: "f", places: ["home"], focus: ["glutes"], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_home_20", name: "Дома за 25 минут", kind: "modern", tagline: "Короткие занятия три-четыре раза в неделю", who: "Мамам и всем, у кого есть только полчаса. После родов сначала нужно разрешение врача.", how: "Три-четыре упражнения без долгого отдыха.", cites: ["iversen", "who"], per_week: [4, 3], mode: "double", weeks: 8, sessions: [{ name: "Низ", slots: [{ slot: "squat", sets: 3, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 3, lo: 12, hi: 25, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 8, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Верх", slots: [{ slot: "hpress", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["knee_pushup", "floor_press", "pushup"] }, { slot: "hpull", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 10, hi: 40, main: false, opt: false, alt: false, prefer: "", soft: [] }] }], goals: { recomp: 2, cut: 3, health: 3, mass: 1 }, exp: { novice: 3, inter: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [60, 40], sex: "f", places: ["home"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, short: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "f_out", name: "Площадка для женщин", kind: "modern", tagline: "Турник, брусья и своё тело без страха", who: "Женщинам, которые занимаются на улице и хотят подтянуться впервые.", how: "К подтягиваниям ведут вис, работа лопатками и медленное опускание. Ноги и ягодицы на каждом занятии.", cites: ["pushups", "robinson"], per_week: [3, 2], mode: "double", weeks: 12, sessions: [{ name: "Улица A", slots: [{ slot: "vpull", sets: 3, lo: 3, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["band_pull", "scap_pull", "neg_pullup"] }, { slot: "squat", sets: 3, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["split_bw"] }, { slot: "hpress", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["incline_pushup", "pushup"] }, { slot: "glute", sets: 3, lo: 12, hi: 25, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Улица B", slots: [{ slot: "hpull", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["inv_row"] }, { slot: "lunge", sets: 3, lo: 10, hi: 24, main: true, opt: false, alt: false, prefer: "", soft: ["lunge_walk", "stepup_bw"] }, { slot: "vpull", sets: 2, lo: 5, hi: 30, main: false, opt: false, alt: false, prefer: "", soft: ["hold_pull", "neg_pullup"] }, { slot: "hinge", sets: 2, lo: 8, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["bridge1"] }, { slot: "triceps", sets: 2, lo: 6, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "grip", sets: 2, lo: 15, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: ["hang"] }] }], goals: { recomp: 3, cut: 2, health: 3, mass: 1, strength: 2 }, exp: { novice: 2, inter: 3, adv: 1 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["pullup_bar"], min_recovery: 0, gentle: false, deload_every: 0, rest: [105, 60], sex: "f", places: ["outdoor"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_start3", name: "Мужской старт в зале", kind: "modern", tagline: "Три дня: освоить базу и быстро прибавить", who: "Мужчинам, которые только начинают в зале.", how: "Два комплекса по очереди. Сначала повторы, потом вес.", cites: ["sexes", "iversen", "pelland", "robinson"], per_week: [3, 2], mode: "double", weeks: 12, sessions: [{ name: "База A", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "База B", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["rdl", "db_rdl"] }, { slot: "vpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, strength: 2, recomp: 3, cut: 2, health: 2 }, exp: { novice: 3 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["barbell|dumbbells|press_machine"], min_recovery: 0, gentle: false, deload_every: 0, rest: [135, 70], sex: "m", places: ["gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_ppl3", name: "Жим, тяга, ноги", kind: "modern", tagline: "Классический сплит на три дня", who: "Мужчинам с опытом, которым нравится нагружать группу целиком за одно занятие.", how: "Каждая группа раз в неделю, но подходов на неё много. При равном объёме сплит не хуже тренировок на всё тело.", cites: ["ramos", "pelland", "robinson"], per_week: [3], mode: "double", weeks: 10, sessions: [{ name: "Жимы", slots: [{ slot: "hpress", sets: 4, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ipress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Тяги", slots: [{ slot: "vpull", sets: 4, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 4, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rear", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "shrug", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Ноги", slots: [{ slot: "squat", sets: 4, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "leg_ext", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 3, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, recomp: 2, cut: 1 }, exp: { inter: 2, adv: 2 }, style: "volume", rir: 2, min_age: 14, max_age: 90, needs: ["barbell|dumbbells"], min_recovery: 1, gentle: false, deload_every: 7, rest: [140, 75], sex: "m", places: ["gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_ppl6", name: "Жим, тяга, ноги, 5–6 дней", kind: "modern", tagline: "Две волны сплита в неделю для опытных", who: "Опытным мужчинам с отличным сном и временем на зал.", how: "Шесть разных занятий по кругу: тяжёлые и насосные. Очередь идёт дальше, даже если дней пять.", cites: ["pelland", "bell", "robinson"], per_week: [5], mode: "double", weeks: 8, sessions: [{ name: "Жимы, сила", slots: [{ slot: "hpress", sets: 4, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ipress", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Тяги, сила", slots: [{ slot: "hpull", sets: 4, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["bb_row"] }, { slot: "vpull", sets: 4, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rear", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Ноги, сила", slots: [{ slot: "squat", sets: 4, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["rdl"] }, { slot: "ham", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 4, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Жимы, объём", slots: [{ slot: "ipress", sets: 4, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "fly", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["fly_cable", "pec_deck"] }, { slot: "lat_raise", sets: 4, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["lat_raise_cable"] }, { slot: "triceps", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["tri_over_cable"] }] }, { name: "Тяги, объём", slots: [{ slot: "vpull", sets: 4, lo: 8, hi: 12, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: ["cable_row_one", "chest_row"] }, { slot: "vpull", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["straight_pull", "pullover"] }, { slot: "biceps", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["curl_incline"] }, { slot: "shrug", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Ноги, объём", slots: [{ slot: "squat", sets: 4, lo: 10, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: ["leg_press", "hack"] }, { slot: "lunge", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "leg_ext", sets: 3, lo: 12, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 3, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, recomp: 1 }, exp: { adv: 3 }, style: "volume", rir: 2, min_age: 18, max_age: 50, needs: ["barbell", "dumbbells"], min_recovery: 2, gentle: false, deload_every: 5, rest: [120, 70], sex: "m", places: ["gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_vshape", name: "Широкая спина и плечи", kind: "modern", tagline: "Четыре дня на V-образный силуэт", who: "Мужчинам с опытом, которым важны плечи и верх спины.", how: "Широчайшие и средние дельты работают три раза в неделю, ноги держим двумя движениями.", cites: ["pelland", "robinson", "singer"], per_week: [4], mode: "double", weeks: 10, sessions: [{ name: "Ширина", slots: [{ slot: "vpull", sets: 4, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 4, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["straight_pull", "pullover"] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Низ", slots: [{ slot: "squat", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 3, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 3, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Толщина", slots: [{ slot: "hpull", sets: 4, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ipress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: true, prefer: "", soft: [] }, { slot: "rear", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 3, lo: 15, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["lat_raise_cable"] }] }, { name: "Плечи и ноги", slots: [{ slot: "vpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "squat", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 3, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, recomp: 2, cut: 1 }, exp: { inter: 3, adv: 3 }, style: "volume", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells|cable"], min_recovery: 1, gentle: false, deload_every: 7, rest: [130, 65], sex: "m", places: ["gym"], focus: ["back", "shoulders"], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_chest", name: "Грудь и руки", kind: "modern", tagline: "Четыре дня с упором на грудь, бицепс и трицепс", who: "Мужчинам, у которых отстают грудь или руки.", how: "Грудь три раза в неделю под разными углами, руки дважды отдельной работой.", cites: ["maeo", "pelland", "robinson"], per_week: [4], mode: "double", weeks: 8, sessions: [{ name: "Грудь, сила", slots: [{ slot: "hpress", sets: 4, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ipress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Ноги", slots: [{ slot: "squat", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Руки", slots: [{ slot: "biceps", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["tri_over_cable", "tri_db"] }, { slot: "biceps", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["curl_incline", "curl_hammer_cable", "hammer"] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["close_bench", "pushdown"] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "grip", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Грудь, объём", slots: [{ slot: "ipress", sets: 4, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "fly", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["fly_cable", "pec_deck"] }, { slot: "vpull", sets: 4, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: true, prefer: "", soft: [] }, { slot: "rear", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, recomp: 2 }, exp: { inter: 3, adv: 3 }, style: "volume", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells|barbell"], min_recovery: 1, gentle: false, deload_every: 6, rest: [130, 70], sex: "m", places: ["gym"], focus: ["chest", "arms"], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_5x5", name: "Штанга 5×5", kind: "modern", tagline: "Присед каждый раз, рост веса почти каждую тренировку", who: "Мужчинам с опытом до года, которым нужна простая сила.", how: "Пять подходов по пять. Три недобора подряд: шаг назад на 10%.", cites: ["linear", "loading"], per_week: [3], mode: "linear", weeks: 12, sessions: [{ name: "Жим и тяга", slots: [{ slot: "squat", sets: 5, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "squat", soft: [] }, { slot: "hpress", sets: 5, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "bench", soft: [] }, { slot: "hpull", sets: 5, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "", soft: ["bb_row", "pendlay"] }] }, { name: "Плечи и становая", slots: [{ slot: "squat", sets: 5, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "squat", soft: [] }, { slot: "vpress", sets: 5, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "press", soft: [] }, { slot: "hinge", sets: 1, lo: 5, hi: 5, main: true, opt: false, alt: false, prefer: "deadlift", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { strength: 3, mass: 2 }, exp: { novice: 3, inter: 2 }, style: "any", rir: 2, min_age: 16, max_age: 50, needs: ["barbell", "rack", "bench"], min_recovery: 1, gentle: false, deload_every: 0, rest: [180, 90], sex: "m", places: ["gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_power4", name: "Сила и объём, 4 дня", kind: "modern", tagline: "Тяжёлые базовые движения и массонаборные подходы в одной неделе", who: "Мужчинам с опытом, которым нужны и сила, и размер.", how: "Два силовых дня по 3–6 повторов, два объёмных по 8–15.", cites: ["loading", "pelland", "robinson"], per_week: [4], mode: "double", weeks: 10, sessions: [{ name: "Верх, сила", slots: [{ slot: "hpress", sets: 4, lo: 3, hi: 6, main: true, opt: false, alt: false, prefer: "", soft: ["bench"] }, { slot: "hpull", sets: 4, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["bb_row"] }, { slot: "vpress", sets: 3, lo: 5, hi: 8, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 6, hi: 8, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Низ, сила", slots: [{ slot: "squat", sets: 4, lo: 3, hi: 6, main: true, opt: false, alt: false, prefer: "", soft: ["squat"] }, { slot: "hinge", sets: 3, lo: 3, hi: 6, main: true, opt: false, alt: false, prefer: "", soft: ["deadlift"] }, { slot: "ham", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 3, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Верх, объём", slots: [{ slot: "ipress", sets: 4, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 4, lo: 8, hi: 12, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "fly", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Низ, объём", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: true, prefer: "", soft: ["front_squat", "leg_press", "hack"] }, { slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["rdl"] }, { slot: "leg_ext", sets: 3, lo: 12, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 4, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { strength: 3, mass: 3 }, exp: { inter: 2, adv: 3 }, style: "volume", rir: 2, min_age: 18, max_age: 55, needs: ["barbell", "rack", "bench"], min_recovery: 2, gentle: false, deload_every: 5, rest: [165, 75], sex: "m", places: ["gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_cut4", name: "Рельеф: сохранить мышцы", kind: "modern", tagline: "Четыре дня при похудении", who: "Мужчинам, которые убирают жир и не хотят терять силу.", how: "Веса остаются тяжёлыми, а подходов умеренно: в дефиците восстановление хуже. Интервалы только в конце.", cites: ["robinson", "iversen", "who"], per_week: [4, 3], mode: "double", weeks: 10, sessions: [{ name: "Верх 1", slots: [{ slot: "hpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "cond", sets: 2, lo: 30, hi: 90, main: false, opt: true, alt: false, prefer: "", soft: ["erg", "bike", "climber"] }] }, { name: "Низ 1", slots: [{ slot: "squat", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 2, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Верх 2", slots: [{ slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ipress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "cond", sets: 2, lo: 30, hi: 90, main: false, opt: true, alt: false, prefer: "", soft: ["bike", "erg", "rope"] }] }, { name: "Низ 2", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["db_rdl", "rdl"] }, { slot: "squat", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: true, prefer: "", soft: [] }, { slot: "ham", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 15, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { cut: 3, recomp: 3 }, exp: { inter: 3, adv: 3, novice: 1 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["barbell|dumbbells"], min_recovery: 1, gentle: false, deload_every: 7, rest: [110, 60], sex: "m", places: ["gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_45", name: "Мужчинам 45+", kind: "modern", tagline: "Сила без лишнего износа суставов", who: "Мужчинам старше 45, которые хотят остаться сильными и подвижными.", how: "Больше повторов, устойчивые варианты, тяг больше, чем жимов.", cites: ["who", "pelland", "robinson"], per_week: [3, 2], mode: "double", weeks: 12, sessions: [{ name: "Ноги и жим", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["leg_press", "goblet"] }, { slot: "hpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["db_bench", "press_machine"] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rotator", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Тяга и плечи", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["db_rdl", "hyper", "trap_dl"] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: ["press_one", "db_press"] }, { slot: "side", sets: 2, lo: 15, hi: 40, main: false, opt: false, alt: false, prefer: "", soft: ["suitcase", "side_plank"] }, { slot: "balance", sets: 1, lo: 20, hi: 40, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { health: 3, recomp: 3, mass: 2, strength: 2, cut: 2 }, exp: { novice: 2, inter: 3, adv: 2 }, style: "any", rir: 2, min_age: 45, max_age: 90, needs: [], min_recovery: 0, gentle: true, deload_every: 8, rest: [130, 75], sex: "m", places: ["gym", "home"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_arms3", name: "Руки и плечи, 3 дня", kind: "modern", tagline: "Всё тело плюс отдельная работа на руки", who: "Мужчинам, которым нужны руки, но нельзя запускать остальное.", how: "База в начале, руки в конце каждого дня.", cites: ["maeo", "pelland", "robinson"], per_week: [3], mode: "double", weeks: 8, sessions: [{ name: "Верх и бицепс", slots: [{ slot: "hpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["chinup", "pulldown_rev"] }, { slot: "biceps", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: ["curl_bb"] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["curl_incline", "hammer"] }, { slot: "lat_raise", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Ноги", slots: [{ slot: "squat", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: ["close_bench", "skull"] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Плечи и трицепс", slots: [{ slot: "vpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["tri_over_cable", "tri_db"] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["pushdown", "diamond"] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "grip", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, recomp: 2 }, exp: { inter: 3, adv: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells|barbell"], min_recovery: 1, gentle: false, deload_every: 7, rest: [120, 65], sex: "m", places: ["gym", "home"], focus: ["arms", "shoulders"], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_home_db", name: "Дома с гантелями", kind: "modern", tagline: "Полноценная масса с парой гантелей", who: "Мужчинам, которые тренируются дома с гантелями.", how: "Работа на одну руку и ногу, медленное опускание и повторы до 15–20, если гантели лёгкие.", cites: ["plotkin", "robinson", "pelland"], per_week: [3], mode: "double", weeks: 10, sessions: [{ name: "Дом A", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["bulgarian", "goblet"] }, { slot: "hpress", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_bench", "floor_press"] }, { slot: "hpull", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_row"] }, { slot: "lat_raise", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Дом B", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_rdl", "rdl_one"] }, { slot: "vpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["pullup", "pullover"] }, { slot: "biceps", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Дом C", slots: [{ slot: "lunge", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["lunge_db", "stepup_db"] }, { slot: "hpress", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: true, prefer: "", soft: ["pushup_feet", "pushup"] }, { slot: "hpull", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_row2", "chest_row"] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["skull_db", "tri_db"] }, { slot: "biceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["hammer"] }, { slot: "calf", sets: 2, lo: 12, hi: 25, main: false, opt: true, alt: false, prefer: "", soft: ["calf_db"] }] }], goals: { mass: 3, recomp: 3, strength: 1, cut: 3, health: 2 }, exp: { novice: 2, inter: 3, adv: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells"], min_recovery: 0, gentle: false, deload_every: 8, rest: [115, 65], sex: "m", places: ["home"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_home_body", name: "Дома: отжимания и ноги", kind: "modern", tagline: "Без оборудования, но всерьёз", who: "Мужчинам, которые начинают дома без ничего.", how: "Лестница отжиманий и приседаний на одной ноге. Отжимания с той же нагрузкой, что в жиме, растят грудь и трицепс похоже.", cites: ["pushups", "plotkin", "robinson"], per_week: [3, 2, 4], mode: "double", weeks: 10, sessions: [{ name: "Толчок", slots: [{ slot: "hpress", sets: 4, lo: 6, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "squat", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["split_bw", "bw_squat"] }, { slot: "triceps", sets: 3, lo: 6, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["diamond", "close_pushup"] }, { slot: "abs", sets: 2, lo: 15, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: ["hollow", "plank"] }] }, { name: "Тяга и низ", slots: [{ slot: "hpull", sets: 3, lo: 12, hi: 25, main: true, opt: false, alt: false, prefer: "", soft: ["prone_row"] }, { slot: "hinge", sets: 3, lo: 6, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["slide_curl", "bridge1"] }, { slot: "vpress", sets: 3, lo: 5, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["pike"] }, { slot: "side", sets: 2, lo: 8, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["superman"] }, { slot: "calf", sets: 2, lo: 12, hi: 25, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Смешанный", slots: [{ slot: "squat", sets: 3, lo: 5, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["shrimp", "split_bw"] }, { slot: "hpress", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: true, prefer: "", soft: ["wide_pushup", "spider_pushup", "incline_pushup"] }, { slot: "ham", sets: 2, lo: 8, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "cond", sets: 2, lo: 20, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: ["climber"] }, { slot: "abs", sets: 2, lo: 8, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["rev_crunch"] }] }], goals: { mass: 2, recomp: 3, cut: 3, health: 3, strength: 1 }, exp: { novice: 3, inter: 2, adv: 1 }, style: "any", rir: 1, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 8, rest: [90, 50], sex: "m", places: ["home"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_bar", name: "Турник и брусья", kind: "modern", tagline: "Уличная классика на верх плюс честные ноги", who: "Мужчинам, которые подтягиваются от 5 раз и отжимаются от 20.", how: "Подтягивания и брусья дважды в неделю, повторы растут, потом добавляется вес на пояс.", cites: ["pushups", "plotkin", "pelland"], per_week: [3], mode: "double", weeks: 12, sessions: [{ name: "Турник", slots: [{ slot: "vpull", sets: 4, lo: 5, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["pullup"] }, { slot: "hpress", sets: 3, lo: 5, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["dips"] }, { slot: "squat", sets: 3, lo: 5, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["pistol", "shrimp", "split_bw"] }, { slot: "abs", sets: 3, lo: 6, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["leg_raise", "hang_leg"] }, { slot: "grip", sets: 2, lo: 15, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Брусья", slots: [{ slot: "hpress", sets: 4, lo: 6, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["pushup_feet", "dips"] }, { slot: "vpull", sets: 3, lo: 5, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["chinup", "pull_neutral"] }, { slot: "vpress", sets: 3, lo: 5, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["pike"] }, { slot: "lunge", sets: 3, lo: 10, hi: 24, main: false, opt: false, alt: false, prefer: "", soft: ["lunge_walk"] }, { slot: "abs", sets: 2, lo: 15, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: ["hollow"] }] }, { name: "Смешанный", slots: [{ slot: "vpull", sets: 3, lo: 4, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["pull_wide", "pullup"] }, { slot: "triceps", sets: 3, lo: 6, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["diamond", "bench_dips"] }, { slot: "hpull", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["inv_row_feet", "inv_row"] }, { slot: "hinge", sets: 3, lo: 6, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["slide_curl", "bridge1"] }, { slot: "cond", sets: 2, lo: 6, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: ["burpee", "inchworm"] }] }], goals: { mass: 3, strength: 2, recomp: 3, cut: 2, health: 2 }, exp: { novice: 1, inter: 3, adv: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["pullup_bar", "dip_bars"], min_recovery: 1, gentle: false, deload_every: 8, rest: [135, 75], sex: "m", places: ["outdoor"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: ["pull5", "push20"], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_bar_start", name: "Турник с нуля", kind: "modern", tagline: "Путь к первым подтягиваниям", who: "Тем, кто пока не подтягивается или делает меньше пяти.", how: "Лопатки, вис на согнутых, медленное опускание, горизонтальные подтягивания. Пять чистых повторов: пора переходить дальше.", cites: ["plotkin", "robinson"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Вис и опускание", slots: [{ slot: "vpull", sets: 4, lo: 3, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["neg_pullup"] }, { slot: "hpress", sets: 3, lo: 6, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "squat", sets: 3, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 2, lo: 6, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["scap_pull"] }, { slot: "abs", sets: 2, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["leg_raise", "dead_bug"] }] }, { name: "Тяга и удержание", slots: [{ slot: "hpull", sets: 4, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["inv_row"] }, { slot: "vpull", sets: 3, lo: 5, hi: 30, main: false, opt: false, alt: false, prefer: "", soft: ["hold_pull", "band_pull"] }, { slot: "lunge", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["lunge_bw", "stepup_bw"] }, { slot: "triceps", sets: 2, lo: 6, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["close_pushup"] }, { slot: "grip", sets: 2, lo: 15, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: ["hang"] }] }], goals: { strength: 2, mass: 2, recomp: 3, cut: 2, health: 3 }, exp: { novice: 3, inter: 1 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["pullup_bar"], min_recovery: 0, gentle: false, deload_every: 0, rest: [120, 60], sex: "any", places: ["outdoor", "home"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: ["pull<5"], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "m_skill", name: "К выходу силой", kind: "modern", tagline: "Взрывные подтягивания, глубокие брусья, хват", who: "Опытным на турнике: от 12 подтягиваний и 25 отжиманий.", how: "Сложное движение первым и свежим, без отказа. Затем база на объём.", cites: ["loading", "pelland"], per_week: [3], mode: "double", weeks: 10, sessions: [{ name: "Выход", slots: [{ slot: "vpull", sets: 4, lo: 1, hi: 6, main: true, opt: false, alt: false, prefer: "", soft: ["muscle_up", "archer_pull"] }, { slot: "hpress", sets: 4, lo: 5, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["dips"] }, { slot: "squat", sets: 3, lo: 3, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["pistol", "shrimp"] }, { slot: "abs", sets: 3, lo: 3, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: ["toes_bar", "hang_leg"] }] }, { name: "Сила", slots: [{ slot: "vpull", sets: 4, lo: 3, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["archer_pull", "pull_wide"] }, { slot: "hpress", sets: 3, lo: 4, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["pseudo", "archer"] }, { slot: "vpress", sets: 3, lo: 5, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["hspu", "pike"] }, { slot: "hinge", sets: 3, lo: 3, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["slide_curl"] }] }, { name: "Объём", slots: [{ slot: "vpull", sets: 4, lo: 5, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["pullup"] }, { slot: "hpull", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["inv_row_feet", "inv_row"] }, { slot: "triceps", sets: 3, lo: 6, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["diamond"] }, { slot: "lunge", sets: 3, lo: 10, hi: 24, main: false, opt: false, alt: false, prefer: "", soft: ["lunge_walk"] }, { slot: "abs", sets: 2, lo: 15, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: ["hollow"] }] }], goals: { strength: 3, mass: 2, recomp: 1 }, exp: { inter: 2, adv: 3 }, style: "any", rir: 2, min_age: 16, max_age: 50, needs: ["pullup_bar", "dip_bars"], min_recovery: 1, gentle: false, deload_every: 6, rest: [165, 90], sex: "any", places: ["outdoor"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: ["pull12", "push25"], sport: false, nw: true, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "kb3", name: "Гири, 3 дня", kind: "modern", tagline: "Одна-две гири на всё тело", who: "Тем, у кого дома гиря и мало места.", how: "Махи, присед, жим, тяга. Веса гирь растут крупным шагом, поэтому сначала набираем повторы.", cites: ["plotkin", "iversen", "pelland"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Мах и жим", slots: [{ slot: "hinge", sets: 4, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["kb_swing", "kb_deadlift"] }, { slot: "vpress", sets: 3, lo: 5, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["kb_press", "press_one"] }, { slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["goblet"] }, { slot: "side", sets: 2, lo: 20, hi: 60, main: false, opt: false, alt: false, prefer: "", soft: ["suitcase"] }] }, { name: "Присед и тяга", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["goblet", "bulgarian"] }, { slot: "hpull", sets: 4, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["db_row"] }, { slot: "hpress", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["kb_floor", "floor_press"] }, { slot: "side", sets: 2, lo: 6, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: ["halo", "windmill"] }] }, { name: "Смешанный", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["rdl_one"] }, { slot: "lunge", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["goblet_lunge"] }, { slot: "hpress", sets: 3, lo: 6, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["pushup"] }, { slot: "biceps", sets: 2, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["curl_kb"] }, { slot: "side", sets: 2, lo: 1, hi: 5, main: false, opt: true, alt: false, prefer: "", soft: ["getup", "overhead_carry"] }] }], goals: { strength: 2, recomp: 3, cut: 3, health: 2, mass: 2 }, exp: { novice: 1, inter: 3, adv: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["kettlebell"], min_recovery: 0, gentle: false, deload_every: 0, rest: [105, 60], sex: "any", places: ["home", "outdoor"], focus: [], helps: [], only_helps: false, kit: ["kettlebell"], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "trx3", name: "Петли", kind: "modern", tagline: "Всё тело на петлях: дом, парк, поездка", who: "Тем, у кого есть петли или кольца.", how: "Сложность меняется наклоном тела: ближе к креплению тяжелее.", cites: ["plotkin", "robinson"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Петли A", slots: [{ slot: "hpull", sets: 4, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["trx_row"] }, { slot: "hpress", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["trx_press"] }, { slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["trx_lunge", "trx_squat"] }, { slot: "abs", sets: 2, lo: 15, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Петли B", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["bridge1"] }, { slot: "ham", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["trx_curl"] }, { slot: "rear", sets: 3, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["trx_y", "trx_face"] }, { slot: "biceps", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["trx_biceps"] }, { slot: "triceps", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["trx_tri"] }, { slot: "side", sets: 2, lo: 15, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { recomp: 3, cut: 2, health: 3, mass: 2, strength: 1 }, exp: { novice: 2, inter: 3, adv: 1 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["trx"], min_recovery: 0, gentle: false, deload_every: 0, rest: [90, 55], sex: "any", places: ["home", "outdoor"], focus: [], helps: [], only_helps: false, kit: ["trx"], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "machines3", name: "Только тренажёры", kind: "modern", tagline: "Без свободных весов и без страховки", who: "Тем, кто не хочет штангу или бережёт спину.", how: "Мышцы на тренажёрах растут так же, как от свободного веса.", cites: ["haugen", "pelland", "robinson"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Тренажёры A", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["leg_press", "hack"] }, { slot: "hpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["press_machine", "smith_bench"] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["pulldown"] }, { slot: "ham", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["leg_curl_seat", "leg_curl"] }, { slot: "lat_raise", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["lat_raise_cable"] }] }, { name: "Тренажёры B", slots: [{ slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["row_machine", "cable_row"] }, { slot: "vpress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["shoulder_machine", "smith_press"] }, { slot: "leg_ext", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "fly", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["pec_deck", "fly_cable"] }, { slot: "glute", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["abd_machine", "kick_cable"] }, { slot: "abs", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["crunch_cable"] }] }], goals: { mass: 3, recomp: 3, cut: 2, health: 3 }, exp: { novice: 3, inter: 2, adv: 1 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["leg_press|hack|leg_machines", "press_machine|smith|cable"], min_recovery: 0, gentle: true, deload_every: 0, rest: [110, 65], sex: "any", places: ["gym"], focus: [], helps: ["lower_back"], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "db_gym3", name: "Только гантели", kind: "modern", tagline: "Скамья и гантели, три дня", who: "Тем, у кого есть скамья и гантели, дома или в зале.", how: "Каждая сторона работает сама, амплитуда шире, чем со штангой.", cites: ["haugen", "pelland", "robinson"], per_week: [3], mode: "double", weeks: 10, sessions: [{ name: "Гантели A", slots: [{ slot: "hpress", sets: 3, lo: 6, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["db_bench"] }, { slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["bulgarian", "goblet"] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["chest_row", "db_row"] }, { slot: "lat_raise", sets: 3, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 2, lo: 10, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Гантели B", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["db_rdl"] }, { slot: "ipress", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["incline_db"] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: ["curl_incline"] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Гантели C", slots: [{ slot: "vpress", sets: 3, lo: 6, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["db_press", "arnold"] }, { slot: "lunge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["lunge_db"] }, { slot: "hpull", sets: 3, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_row"] }, { slot: "rear", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["rear_fly"] }, { slot: "glute", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["db_thrust"] }] }], goals: { mass: 3, recomp: 3, cut: 2, health: 2, strength: 1 }, exp: { novice: 2, inter: 3, adv: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["dumbbells", "bench"], min_recovery: 1, gentle: false, deload_every: 8, rest: [120, 70], sex: "any", places: ["gym", "home"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "home_gym", name: "Домашний зал со штангой", kind: "modern", tagline: "Рама, скамья и штанга дома", who: "Тем, у кого дома своя штанга и рама.", how: "Две силовые тренировки и одна объёмная.", cites: ["loading", "pelland", "robinson"], per_week: [3], mode: "double", weeks: 12, sessions: [{ name: "Присед", slots: [{ slot: "squat", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["squat"] }, { slot: "hpress", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["bench"] }, { slot: "hpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["bb_row"] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Становая", slots: [{ slot: "hinge", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["deadlift"] }, { slot: "vpress", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["press"] }, { slot: "vpull", sets: 3, lo: 5, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "biceps", sets: 2, lo: 8, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: ["curl_bb"] }] }, { name: "Объём", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["front_squat", "squat"] }, { slot: "triceps", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: ["close_bench"] }, { slot: "hinge", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: ["rdl"] }, { slot: "glute", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["hip_thrust"] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { strength: 3, mass: 3, recomp: 2 }, exp: { inter: 3, adv: 2, novice: 1 }, style: "any", rir: 2, min_age: 16, max_age: 60, needs: ["barbell", "rack", "bench"], min_recovery: 1, gentle: false, deload_every: 7, rest: [165, 80], sex: "any", places: ["home"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "out_mix", name: "Площадка для всех", kind: "modern", tagline: "Турник, брусья, ступени, бег на месте", who: "Тем, кто занимается на улице и хочет и силы, и выносливости.", how: "Силовые упражнения первыми, короткий круг на выносливость в конце.", cites: ["pushups", "who", "robinson"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Верх и круг", slots: [{ slot: "vpull", sets: 3, lo: 3, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 5, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 6, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "cond", sets: 3, lo: 20, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: ["climber", "jacks"] }] }, { name: "Ноги и круг", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lunge", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["lunge_walk", "stepup_bw"] }, { slot: "hpull", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["inv_row"] }, { slot: "side", sets: 2, lo: 15, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "cond", sets: 2, lo: 6, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: ["jump_squat", "high_knees", "march"] }] }], goals: { cut: 3, recomp: 3, health: 3, mass: 1, strength: 1 }, exp: { novice: 2, inter: 3, adv: 1 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: ["pullup_bar"], min_recovery: 0, gentle: false, deload_every: 0, rest: [90, 50], sex: "any", places: ["outdoor"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "travel", name: "Поездка и гостиница", kind: "modern", tagline: "Без оборудования, 25 минут", who: "Тем, кто в дороге и не хочет терять форму.", how: "Немного тяжёлой работы сохраняет мышцы. Вернёшься: продолжим основную программу.", cites: ["iversen", "pushups"], per_week: [3, 2, 4], mode: "double", weeks: 4, sessions: [{ name: "Дорога A", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 6, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 8, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Дорога B", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 5, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 2, lo: 12, hi: 25, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 15, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { recomp: 1, cut: 1, health: 2, mass: 1 }, exp: { novice: 1, inter: 1, adv: 1 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [60, 40], sex: "any", places: ["home", "outdoor"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, short: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "circuit3", name: "Круговая на выносливость", kind: "modern", tagline: "Плотные тренировки, пульс и сила вместе", who: "Тем, кто худеет и любит двигаться без долгих пауз.", how: "Отдых 40–60 секунд, движения на разные мышцы идут подряд. Для роста силы есть схемы лучше.", cites: ["iversen", "who"], per_week: [3, 2], mode: "double", weeks: 8, sessions: [{ name: "Круг A", slots: [{ slot: "squat", sets: 3, lo: 12, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 3, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "cond", sets: 3, lo: 30, hi: 60, main: false, opt: false, alt: false, prefer: "", soft: ["climber", "jacks", "march", "bike"] }, { slot: "abs", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Круг B", slots: [{ slot: "hinge", sets: 3, lo: 12, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lunge", sets: 3, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "cond", sets: 3, lo: 6, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["thruster_db", "burpee", "inchworm", "march"] }, { slot: "side", sets: 2, lo: 15, hi: 40, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { cut: 3, health: 2, recomp: 2 }, exp: { novice: 2, inter: 3, adv: 1 }, style: "any", rir: 2, min_age: 14, max_age: 60, needs: [], min_recovery: 1, gentle: false, deload_every: 0, rest: [50, 40], sex: "any", places: ["home", "gym", "outdoor"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "sport2", name: "Сила для бегуна и игровика", kind: "modern", tagline: "Две тренировки рядом с твоим спортом", who: "Тем, кто бегает, играет в футбол или занимается единоборствами.", how: "Мало подходов и много пользы: задняя поверхность, одна нога, приводящие, корпус. Не ставь тяжёлые ноги за день до игры.", cites: ["pelland", "iversen"], per_week: [2], mode: "double", weeks: 12, sessions: [{ name: "Мощь", slots: [{ slot: "squat", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 3, lo: 3, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["nordic", "leg_curl_seat", "ball_curl"] }, { slot: "hpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 8, hi: 30, main: false, opt: false, alt: false, prefer: "", soft: ["copenhagen", "side_add"] }, { slot: "calf", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Одна нога", slots: [{ slot: "hinge", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["rdl_one", "rdl"] }, { slot: "lunge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["stepup_db", "lunge_db", "stepup_bw"] }, { slot: "hpress", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["pallof", "suitcase"] }, { slot: "vpull", sets: 2, lo: 6, hi: 12, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { strength: 3, health: 2, recomp: 2, cut: 2, mass: 1 }, exp: { novice: 2, inter: 3, adv: 3 }, style: "any", rir: 2, min_age: 14, max_age: 60, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [135, 70], sex: "any", places: ["gym", "home"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: true, nw: true, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "back_care", name: "Береги поясницу", kind: "modern", tagline: "Сильные ягодицы и корпус без давления на спину", who: "Тем, у кого поясница даёт о себе знать, но врач не запретил нагрузку.", how: "Без наклонов с весом и штанги на спине. Корпус учится держать положение. При боли в ноге, онемении или слабости сначала к врачу.", cites: ["haugen", "robinson"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Опора A", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["leg_press", "hack", "box_squat"] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["row_machine", "chest_row", "trx_row"] }, { slot: "glute", sets: 3, lo: 10, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["db_thrust", "thrust_one"] }, { slot: "side", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["bird_dog"] }, { slot: "abs", sets: 2, lo: 8, hi: 16, main: false, opt: false, alt: false, prefer: "", soft: ["dead_bug"] }] }, { name: "Опора B", slots: [{ slot: "lunge", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["stepup_bw", "stepup_db"] }, { slot: "hpress", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["leg_curl_seat", "leg_curl"] }, { slot: "side", sets: 2, lo: 15, hi: 40, main: false, opt: false, alt: false, prefer: "", soft: ["side_plank", "pallof"] }] }], goals: { health: 3, recomp: 3, mass: 2, cut: 3, strength: 1 }, exp: { novice: 3, inter: 3, adv: 2 }, style: "any", rir: 3, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: true, deload_every: 0, rest: [100, 60], sex: "any", places: ["gym", "home"], focus: [], helps: ["lower_back"], only_helps: true, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "knee_care", name: "Береги колени", kind: "modern", tagline: "Ноги через таз и заднюю поверхность", who: "Тем, у кого колени болят в глубоком приседе.", how: "Нагрузка уходит в тазобедренный сустав, амплитуда в колене только без боли. Опухло или заклинивает: к врачу.", cites: ["haugen", "robinson"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Таз A", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["rdl", "db_rdl", "bridge1"] }, { slot: "hpress", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "squat", sets: 2, lo: 10, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["leg_press", "trx_squat", "box_squat", "wall_sit"] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Таз B", slots: [{ slot: "glute", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["hip_thrust", "db_thrust", "thrust_one"] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpress", sets: 2, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["leg_curl_seat", "ball_curl"] }, { slot: "glute", sets: 2, lo: 12, hi: 25, main: false, opt: false, alt: false, prefer: "", soft: ["side_leg", "clam", "band_walk"] }, { slot: "abs", sets: 2, lo: 8, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { health: 3, recomp: 3, mass: 2, cut: 3, strength: 1 }, exp: { novice: 3, inter: 3, adv: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: true, deload_every: 0, rest: [105, 60], sex: "any", places: ["gym", "home"], focus: [], helps: ["knee"], only_helps: true, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "shoulder_care", name: "Береги плечи", kind: "modern", tagline: "Тяги, нейтральный хват и вращатели", who: "Тем, у кого плечо беспокоит в жимах.", how: "Тяг вдвое больше, чем жимов, жимы только в удобной амплитуде. Боль ночью или слабость руки: к врачу.", cites: ["haugen", "robinson"], per_week: [3, 2], mode: "double", weeks: 10, sessions: [{ name: "Плечо A", slots: [{ slot: "hpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "squat", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 2, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_bench", "floor_press", "incline_pushup"] }, { slot: "rotator", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rear", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["band_apart", "face_pull"] }, { slot: "abs", sets: 2, lo: 8, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Плечо B", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: ["pulldown_close", "pulldown"] }, { slot: "vpress", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["press_one", "wall_slide"] }, { slot: "hpull", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: true, prefer: "", soft: [] }, { slot: "rotator", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { health: 3, recomp: 3, mass: 2, cut: 2, strength: 1 }, exp: { novice: 3, inter: 3, adv: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: true, deload_every: 0, rest: [110, 60], sex: "any", places: ["gym", "home"], focus: [], helps: ["shoulder"], only_helps: true, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "senior_home", name: "60+ дома", kind: "modern", tagline: "Встать, пройти, удержать равновесие", who: "Людям старше 60 дома, со стулом и стеной рядом.", how: "Сила ног, опора рук и равновесие в каждом занятии. Всегда рядом с устойчивой опорой.", cites: ["who", "robinson"], per_week: [3, 2], mode: "double", weeks: 12, sessions: [{ name: "Опора", slots: [{ slot: "squat", sets: 2, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["box_squat"] }, { slot: "hpress", sets: 2, lo: 8, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["wall_pushup", "incline_pushup"] }, { slot: "hinge", sets: 2, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["bridge"] }, { slot: "balance", sets: 2, lo: 15, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: ["one_leg"] }, { slot: "calf", sets: 2, lo: 12, hi: 25, main: false, opt: false, alt: false, prefer: "", soft: ["calf_bw"] }] }, { name: "Шаг", slots: [{ slot: "cond", sets: 3, lo: 40, hi: 90, main: false, opt: false, alt: false, prefer: "", soft: ["march"] }, { slot: "hpull", sets: 2, lo: 12, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["band_row", "db_row", "prone_row"] }, { slot: "glute", sets: 2, lo: 12, hi: 25, main: false, opt: false, alt: false, prefer: "", soft: ["side_leg"] }, { slot: "side", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["bird_dog"] }, { slot: "balance", sets: 2, lo: 20, hi: 60, main: false, opt: false, alt: false, prefer: "", soft: ["heel_toe"] }] }], goals: { health: 3, recomp: 2, cut: 2, strength: 1, mass: 1 }, exp: { novice: 3, inter: 2, adv: 1 }, style: "any", rir: 3, min_age: 60, max_age: 90, needs: [], min_recovery: 0, gentle: true, deload_every: 0, rest: [90, 60], sex: "any", places: ["home"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "senior_gym", name: "60+ в зале", kind: "modern", tagline: "Тренажёры, запас сил и равновесие", who: "Людям старше 60, которые ходят в зал.", how: "Тренажёры дают нагрузку без риска упасть, равновесие тренируем отдельно.", cites: ["who", "haugen", "pelland"], per_week: [3, 2], mode: "double", weeks: 12, sessions: [{ name: "Зал A", slots: [{ slot: "squat", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["leg_press"] }, { slot: "hpress", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["press_machine"] }, { slot: "hpull", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["row_machine", "cable_row"] }, { slot: "balance", sets: 2, lo: 15, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: ["one_leg"] }, { slot: "calf", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Зал B", slots: [{ slot: "hinge", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["hyper", "pull_through", "db_rdl"] }, { slot: "vpull", sets: 2, lo: 10, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["pulldown"] }, { slot: "leg_ext", sets: 2, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["leg_ext"] }, { slot: "glute", sets: 2, lo: 12, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: ["abd_machine", "bridge"] }, { slot: "side", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["bird_dog"] }, { slot: "balance", sets: 1, lo: 20, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: ["heel_toe"] }] }], goals: { health: 3, recomp: 3, strength: 2, mass: 2, cut: 2 }, exp: { novice: 3, inter: 3, adv: 2 }, style: "any", rir: 3, min_age: 60, max_age: 90, needs: ["leg_press|press_machine|cable|row_machine"], min_recovery: 0, gentle: true, deload_every: 0, rest: [120, 75], sex: "any", places: ["gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: false, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "teen3", name: "Подросткам 14–17", kind: "modern", tagline: "Техника, своё тело и умеренные веса", who: "Подросткам: сначала научиться двигаться, потом прибавлять.", how: "8–15 повторов с запасом, без проверок максимума. Хорошо, когда технику один раз посмотрит тренер.", cites: ["who", "plotkin"], per_week: [3, 2], mode: "double", weeks: 12, sessions: [{ name: "Навык A", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["goblet", "bw_squat"] }, { slot: "hpress", sets: 3, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["pushup", "incline_pushup"] }, { slot: "hpull", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 2, lo: 15, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Навык B", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["db_rdl", "bridge1"] }, { slot: "vpull", sets: 3, lo: 5, hi: 12, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "lunge", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["lunge_bw", "lunge_db"] }, { slot: "vpress", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 15, hi: 40, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { mass: 3, strength: 3, recomp: 3, health: 3, cut: 2 }, exp: { novice: 3, inter: 3, adv: 1 }, style: "any", rir: 3, min_age: 14, max_age: 17, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [105, 60], sex: "any", places: ["gym", "home", "outdoor"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "office3", name: "После сидячего дня", kind: "modern", tagline: "Спина, ягодицы, грудной отдел за 35 минут", who: "Тем, кто сидит по 8 часов и чувствует себя зажатым.", how: "Тяги, разгибатели бедра и короткая подвижность в конце.", cites: ["iversen", "who"], per_week: [3, 2], mode: "double", weeks: 8, sessions: [{ name: "Раскрыться A", slots: [{ slot: "hinge", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 8, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["bird_dog", "superman"] }, { slot: "mob", sets: 1, lo: 20, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: ["hip_flexor", "cat_cow"] }, { slot: "mob", sets: 1, lo: 20, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: ["thread", "torso_tw"] }] }, { name: "Раскрыться B", slots: [{ slot: "squat", sets: 3, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpress", sets: 2, lo: 6, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 2, lo: 10, hi: 20, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rear", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: ["band_apart", "face_pull"] }, { slot: "mob", sets: 1, lo: 20, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: ["door_chest", "lat_bench", "cat_cow"] }] }], goals: { health: 3, recomp: 2, cut: 2 }, exp: { novice: 3, inter: 2 }, style: "any", rir: 2, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: false, deload_every: 0, rest: [75, 50], sex: "any", places: ["home", "gym"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, short: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "mobility3", name: "Подвижность и корпус", kind: "modern", tagline: "Лёгкие занятия на гибкость и опору", who: "Тем, кому нужна мягкая нагрузка: стресс, скованность, пауза в силовых.", how: "Растяжка по 20–45 секунд и спокойная работа корпуса. Мышцы и силу это поддержит, но не заменит силовые.", cites: ["who", "iversen"], per_week: [3, 2, 4], mode: "double", weeks: 6, sessions: [{ name: "Бёдра", slots: [{ slot: "squat", sets: 2, lo: 10, hi: 20, main: true, opt: false, alt: false, prefer: "", soft: ["box_squat", "bw_squat"] }, { slot: "hinge", sets: 2, lo: 12, hi: 25, main: true, opt: false, alt: false, prefer: "", soft: ["bridge"] }, { slot: "mob", sets: 2, lo: 20, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: ["hip_flexor", "ham_wall"] }, { slot: "mob", sets: 2, lo: 20, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: ["switch90", "happy"] }, { slot: "mob", sets: 1, lo: 20, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: ["calf_stretch"] }] }, { name: "Спина и плечи", slots: [{ slot: "side", sets: 2, lo: 8, hi: 15, main: true, opt: false, alt: false, prefer: "", soft: ["bird_dog"] }, { slot: "abs", sets: 2, lo: 8, hi: 16, main: true, opt: false, alt: false, prefer: "", soft: ["dead_bug"] }, { slot: "mob", sets: 2, lo: 20, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: ["cat_cow"] }, { slot: "mob", sets: 2, lo: 20, hi: 45, main: false, opt: false, alt: false, prefer: "", soft: ["thread", "torso_tw"] }, { slot: "mob", sets: 1, lo: 20, hi: 45, main: false, opt: true, alt: false, prefer: "", soft: ["door_chest", "cross_sh"] }] }], goals: { health: 2 }, exp: { novice: 1, inter: 1, adv: 0 }, style: "any", rir: 3, min_age: 14, max_age: 90, needs: [], min_recovery: 0, gentle: true, deload_every: 0, rest: [45, 30], sex: "any", places: ["home", "gym", "outdoor"], focus: [], helps: [], only_helps: false, kit: [], lifts: [], reps: [], sport: false, nw: true, body_only: false, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "bench_spec", name: "Специализация: жим лёжа", kind: "modern", tagline: "Жим три раза в неделю, остальное на поддержке", who: "Опытным, у кого цель в жиме лёжа.", how: "Тяжёлый, средний и лёгкий жим. Частая практика помогает силе именно в этом движении.", cites: ["loading", "pelland", "robinson"], per_week: [3], mode: "double", weeks: 8, sessions: [{ name: "Тяжёлый жим", slots: [{ slot: "hpress", sets: 5, lo: 3, hi: 5, main: true, opt: false, alt: false, prefer: "bench", soft: [] }, { slot: "hpull", sets: 4, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "squat", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "triceps", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }] }, { name: "Лёгкий жим", slots: [{ slot: "hpress", sets: 4, lo: 8, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: ["bench"] }, { slot: "hinge", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "rotator", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Средний жим", slots: [{ slot: "hpress", sets: 4, lo: 5, hi: 7, main: true, opt: false, alt: false, prefer: "", soft: ["bench"] }, { slot: "ipress", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: true, prefer: "", soft: [] }, { slot: "triceps", sets: 3, lo: 10, hi: 15, main: false, opt: false, alt: false, prefer: "", soft: ["close_bench"] }, { slot: "rear", sets: 2, lo: 12, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { strength: 3, mass: 1 }, exp: { inter: 2, adv: 3 }, style: "any", rir: 2, min_age: 18, max_age: 60, needs: ["barbell", "rack", "bench"], min_recovery: 1, gentle: false, deload_every: 4, rest: [180, 80], sex: "any", places: ["gym", "home"], focus: [], helps: [], only_helps: false, kit: [], lifts: ["bench"], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "squat_spec", name: "Специализация: присед", kind: "modern", tagline: "Присед три раза в неделю", who: "Опытным, у кого цель в приседе.", how: "Тяжёлый, объёмный и лёгкий присед. Становая один раз, верх на поддержке.", cites: ["loading", "pelland", "robinson"], per_week: [3], mode: "double", weeks: 8, sessions: [{ name: "Тяжёлый присед", slots: [{ slot: "squat", sets: 5, lo: 3, hi: 5, main: true, opt: false, alt: false, prefer: "squat", soft: [] }, { slot: "hpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 6, hi: 10, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 3, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Лёгкий присед", slots: [{ slot: "squat", sets: 3, lo: 6, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["front_squat", "squat"] }, { slot: "hinge", sets: 3, lo: 4, hi: 6, main: true, opt: false, alt: false, prefer: "", soft: ["deadlift"] }, { slot: "vpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 15, hi: 40, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Объёмный присед", slots: [{ slot: "squat", sets: 4, lo: 6, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["squat"] }, { slot: "vpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "calf", sets: 2, lo: 10, hi: 20, main: false, opt: true, alt: false, prefer: "", soft: [] }] }], goals: { strength: 3, mass: 2 }, exp: { inter: 2, adv: 3 }, style: "any", rir: 2, min_age: 18, max_age: 55, needs: ["barbell", "rack", "bench"], min_recovery: 2, gentle: false, deload_every: 4, rest: [195, 80], sex: "any", places: ["gym", "home"], focus: [], helps: [], only_helps: false, kit: [], lifts: ["squat"], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." },
  { id: "dead_spec", name: "Специализация: становая", kind: "modern", tagline: "Одна тяжёлая тяга и помощь спине и ягодицам", who: "Опытным, у кого цель в становой.", how: "Тяжёлую тягу делаем раз в неделю, второй день легче: она забирает много сил.", cites: ["loading", "pelland"], per_week: [3], mode: "double", weeks: 8, sessions: [{ name: "Тяжёлая тяга", slots: [{ slot: "hinge", sets: 4, lo: 3, hi: 5, main: true, opt: false, alt: false, prefer: "deadlift", soft: [] }, { slot: "vpull", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "ham", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "abs", sets: 3, lo: 8, hi: 15, main: false, opt: true, alt: false, prefer: "", soft: [] }] }, { name: "Присед и жим", slots: [{ slot: "squat", sets: 4, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["squat"] }, { slot: "hpress", sets: 3, lo: 5, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: [] }, { slot: "side", sets: 2, lo: 20, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: ["suitcase"] }] }, { name: "Лёгкая тяга", slots: [{ slot: "hinge", sets: 3, lo: 6, hi: 8, main: true, opt: false, alt: false, prefer: "", soft: ["rdl"] }, { slot: "vpress", sets: 3, lo: 6, hi: 10, main: true, opt: false, alt: false, prefer: "", soft: [] }, { slot: "glute", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: false, prefer: "", soft: ["hip_thrust"] }, { slot: "hpull", sets: 3, lo: 8, hi: 12, main: false, opt: false, alt: true, prefer: "", soft: [] }, { slot: "grip", sets: 2, lo: 20, hi: 60, main: false, opt: true, alt: false, prefer: "", soft: ["hang", "farmer"] }] }], goals: { strength: 3, mass: 2 }, exp: { inter: 2, adv: 3 }, style: "any", rir: 2, min_age: 18, max_age: 55, needs: ["barbell", "rack", "bench"], min_recovery: 2, gentle: false, deload_every: 4, rest: [195, 80], sex: "any", places: ["gym", "home"], focus: [], helps: [], only_helps: false, kit: [], lifts: ["deadlift"], reps: [], sport: false, nw: false, body_only: false, healthy: true, reviewedBy: null, origin: "Собрано приложением по правилам из источников. Не авторская программа тренера." }
];

// data/labels.json
var labels_default = {
  equipment: [["barbell", "Штанга и блины"], ["rack", "Стойки или рама"], ["bench", "Скамья"], ["dumbbells", "Гантели"], ["kettlebell", "Гири"], ["pullup_bar", "Турник"], ["dip_bars", "Брусья"], ["cable", "Блочная рама, кроссовер"], ["leg_press", "Жим ногами"], ["leg_machines", "Разгибание и сгибание ног"], ["press_machine", "Жимовые тренажёры"], ["row_machine", "Тяга с опорой грудью"], ["calf_machine", "Тренажёр для икр"], ["back_ext", "Скамья для гиперэкстензии"], ["trap_bar", "Трэп-гриф"], ["bands", "Резинки"], ["trx", "Петли TRX или кольца"], ["smith", "Машина Смита"], ["hack", "Гакк-машина"], ["pec_deck", "Тренажёр «бабочка»"], ["hip_machine", "Сведение и разведение ног"], ["assist", "Гравитрон, помощь в подтягиваниях"], ["cardio", "Велотренажёр или гребля"], ["ball", "Фитбол"], ["wheel", "Ролик для пресса"], ["rope", "Скакалка"]],
  muscles: { quadriceps: "Квадрицепс", hamstring: "Бицепс бедра", gluteal: "Ягодицы", chest: "Грудь", "upper-back": "Спина", "front-deltoids": "Плечи", "back-deltoids": "Задние дельты", triceps: "Трицепс", biceps: "Бицепс", calves: "Икры", abs: "Пресс", obliques: "Косые", abductor: "Приводящие", "lower-back": "Поясница", forearm: "Предплечья", trapezius: "Трапеции" },
  goals: { mass: "набрать мышцы", strength: "стать сильнее", recomp: "подтянуть форму", cut: "похудеть и сохранить мышцы", health: "здоровье и тонус" },
  experience: { novice: "новичок", inter: "есть опыт", adv: "опытный" },
  limits: { lower_back: "поясницу", knee: "колени", shoulder: "плечи", elbow: "локти", wrist: "запястья", hip: "тазобедренные", neck: "шею" },
  health: { heart: "болезнь сердца", pressure: "давление", chest_pain: "боль в груди или обмороки", surgery: "недавняя операция", hernia: "грыжа", diabetes: "диабет", pregnancy: "беременность" },
  sports: { legs: "бег, футбол, велосипед", upper: "плавание, гребля, теннис", fight: "единоборства", light: "йога, ходьба" },
  days: ["пн", "вт", "ср", "чт", "пт", "сб", "вс"],
  priorities: { chest: { name: "Грудь", muscles: ["chest"], slots: ["fly", "ipress"] }, back: { name: "Спина", muscles: ["upper-back"], slots: ["hpull", "vpull"] }, shoulders: { name: "Плечи", muscles: ["front-deltoids"], slots: ["lat_raise"] }, arms: { name: "Руки", muscles: ["biceps", "triceps"], slots: ["biceps", "triceps"] }, legs: { name: "Ноги", muscles: ["quadriceps", "hamstring"], slots: ["leg_ext", "ham", "lunge"] }, glutes: { name: "Ягодицы", muscles: ["gluteal"], slots: ["glute"] }, abs: { name: "Пресс", muscles: ["abs"], slots: ["abs"] } },
  sore: { legs: { name: "Ноги", muscles: ["calves", "gluteal", "hamstring", "quadriceps"] }, back: { name: "Спина", muscles: ["lower-back", "upper-back"] }, chest: { name: "Грудь", muscles: ["chest"] }, shoulders: { name: "Плечи", muscles: ["back-deltoids", "front-deltoids"] }, arms: { name: "Руки", muscles: ["biceps", "triceps"] } },
  lifts: { squat: "Приседания", bench: "Жим лёжа", deadlift: "Становая", press: "Жим стоя", bb_row: "Тяга в наклоне", db_bench: "Жим гантелей лёжа", goblet: "Присед с гантелью", db_rdl: "Румынская с гантелями", pulldown: "Верхний блок", leg_press: "Жим ногами" },
  goalLifts: { bench: "Жим лёжа", squat: "Приседания", deadlift: "Становая тяга", press: "Жим стоя", incline_bb: "Жим на наклонной", bb_row: "Тяга в наклоне", trap_dl: "Становая с трэп-грифом", rdl: "Румынская тяга", hip_thrust: "Ягодичный мост со штангой", curl_bb: "Бицепс со штангой", db_bench: "Жим гантелей лёжа", leg_press: "Жим ногами", pulldown: "Верхний блок", pullup: "Подтягивания", dips: "Брусья", pushup: "Отжимания" },
  goalPlan: { mass: "Повторы и отдых взяты для роста мышц, подходов немного больше.", strength: "В главных движениях повторов меньше, а отдых дольше: так растёт сила.", recomp: "Главные движения тяжёлые, в остальных повторов чуть больше.", cut: "Веса в главных движениях держим высокими, чтобы сохранить мышцы. Подходов чуть меньше, в мелких упражнениях отдых короче.", health: "Повторов больше, веса умеренные, отдых короче. Подходов меньше, чем для роста мышц." },
  healthPlan: { heart: { text: "От 10 повторов, запас 4, отдых от 2,5 минут. Без долгих удержаний и интенсивных интервалов. Боль в груди, головокружение, одышка: сразу остановись. В конце 5–10 минут спокойной ходьбы.", src: "aha" }, chest_pain: { text: "От 10 повторов, запас 4, отдых от 2,5 минут. Без долгих удержаний. Если симптом повторился, прекрати нагрузку и обратись к врачу.", src: "aha" }, pressure: { text: "Дыши ровно, выдыхай на усилии. Без долгих удержаний. В конце 5–10 минут спокойной ходьбы: после лекарств от давления резко останавливаться не стоит.", src: "aha" }, surgery: { text: "Не больше 2 подходов, от 10 повторов, запас 4. Скручиваний нет. Когда врач разрешит больше, убери отметку в анкете.", src: "product" }, hernia: { text: "Убрал всё, что нагружает поясницу, и скручивания. Боль или выпячивание усилились: остановись и покажись врачу.", src: "product" }, diabetes: { text: "10–15 повторов. Не тренируйся голодным, держи рядом быстрые углеводы, следи за сахаром, как сказал врач. Проверяй стопы после тренировки.", src: "acsm_t2d" } }
};

// data/sources.json
var sources_default = {
  mcr_books: { title: "Стюарт Макроберт: Brawn («Думай! Бодибилдинг без стероидов») и Beyond Brawn («Думай! 2»)", trust: "book", url: "https://www.hardgainer.com/", text: "Мало упражнений, чистая техника, долгий цикл с лёгким стартом и маленькие прибавки веса." },
  mcr_templates: { title: "Пять схем Макроберта в пересказе Old School Trainer", trust: "book", url: "https://oldschooltrainer.com/stuart-mcroberts-hardgainer-routines/", text: "Всё тело, две тренировки, три дня, сверхкороткая и тяни-толкай. Подходы и повторы в пересказе не указаны." },
  mcr_ironman: { title: "Макроберт, Hardgainer: Experimental Training, Iron Man", trust: "book", url: "https://www.ironmanmagazine.com/hardgainer-experimental-training/", text: "Четыре схемы: чередование через день, две тренировки, всё тело дважды и всё тело с разными упражнениями. Сравнивать программы стоит не раньше чем через 6 недель." },
  mcr_interview: { title: "Интервью Макроберта, EliteFTS", trust: "book", url: "https://www.elitefts.com/education/inside-the-mind-of-stuart-mcrobert-training-advice-youre-not-following/", text: "Обычно две тренировки в неделю, 1–5 рабочих подходов, чаще 1–3. Новой схеме давать не меньше 12 недель." },
  mcr_squat20: { title: "New Brawn, книга 1: курс с приседом на 20 повторов", trust: "book", url: "https://www.hardgainer.com/book/new-brawn-series-book-1/", text: "Старая схема для массы, которую Макроберт обновил и сделал основой отдельной книги." },
  pelland: { title: "Pelland и соавт. Доза силовой тренировки: объём и частота (67 исследований)", trust: "study", url: "https://sportrxiv.org/index.php/server/preprint/view/460", text: "Мышцы: заметный эффект примерно с 4 подходов на группу в неделю, 5–10 дают лучшую отдачу на подход, дальше прибавка всё меньше. Для силы хватает 1–4 подходов, но помогает частота." },
  robinson: { title: "Robinson и соавт. Близость к отказу, сила и мышцы", trust: "study", url: "https://sportrxiv.org/index.php/server/preprint/download/295/699/654", text: "Для роста мышц полезно работать ближе к отказу. Для силы запас повторов почти не важен." },
  refalo: { title: "Отказ или 1–2 повтора в запасе, 8 недель", trust: "study", url: "https://pubmed.ncbi.nlm.nih.gov/38393985/", text: "Рост квадрицепса одинаковый, а усталость после отказа больше." },
  singer: { title: "Singer и соавт., 2024. Отдых между подходами", trust: "study", url: "https://www.frontiersin.org/articles/10.3389/fspor.2024.1429789/full", text: "Отдых дольше 60 секунд немного лучше для мышц. После 90 секунд явной добавки нет." },
  plotkin: { title: "Plotkin и соавт., PeerJ 2022. Вес или повторы", trust: "study", url: "https://peerj.com/articles/14142", text: "Прибавлять вес или прибавлять повторы: мышцы растут похоже. Это важно, если гантелей мало." },
  haugen: { title: "Haugen и соавт., 2023. Свободный вес или тренажёры (13 исследований)", trust: "study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10426227/", text: "Мышцы растут одинаково. Сила растёт больше всего в том движении, которое тренируешь." },
  loading: { title: "Schoenfeld и соавт., 2021. Диапазоны повторов", trust: "study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7927075/", text: "Чтобы поднять максимум на 1 повтор, нужны тяжёлые подходы: в этом тесте они заметно обходят лёгкие." },
  maeo: { title: "Maeo и соавт., 2022. Трицепс из-за головы или вниз", trust: "study", url: "https://pubmed.ncbi.nlm.nih.gov/35819335/", text: "За 12 недель на блоке трицепс вырос примерно в 1,4 раза больше при разгибании из-за головы. Данные взяты из обзора этого исследования." },
  ramos: { title: "Ramos-Campo и соавт., 2024. Сплит или всё тело (14 исследований)", trust: "study", url: "https://pubmed.ncbi.nlm.nih.gov/38595233/", text: "При равном объёме результат одинаковый. Выбирай то, что легче выполнять регулярно." },
  craven: { title: "Craven и соавт., 2022. Острая нехватка сна", trust: "study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9584849/", text: "Работоспособность ниже в среднем на 7,6%, сила примерно на 2,9%." },
  bell: { title: "Bell и соавт., 2023. Консенсус о разгрузке", trust: "study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/", text: "Разгрузку делают в первую очередь снижением объёма, частота зависит от реакции человека." },
  sexes: { title: "Refalo и соавт., PeerJ 2025. Рост мышц у женщин и мужчин", trust: "study", url: "https://peerj.com/articles/19042", text: "Относительно старта мышцы растут похоже. В абсолютных цифрах у мужчин чуть больше, заметнее в верхней части тела." },
  cycle: { title: "Colenso-Semple и соавт., 2023. Фаза цикла и силовые тренировки", trust: "study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10076834", text: "Пока рано утверждать, что фаза цикла заметно меняет силу или рост мышц. Подстраивать план по самочувствию, а не по календарю." },
  glutes: { title: "Plotkin и соавт., 2023. Ягодичный мост или присед", trust: "study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10593473/", text: "За 9 недель ягодицы выросли похоже. Бёдра больше растит присед, сила растёт в том движении, которое делаешь." },
  pushups: { title: "Kikuchi и Nakazato, 2017. Отжимания или лёгкий жим лёжа", trust: "study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5812864", text: "18 мужчин, 8 недель: при похожей нагрузке отжимания и жим дали близкий рост груди и трицепса. Исследование маленькое." },
  bands: { title: "Lopes и соавт., 2019. Резинки или обычные веса", trust: "study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6383082", text: "Эластичное сопротивление даёт похожую прибавку силы." },
  iversen: { title: "Iversen и соавт., 2021. Как тренироваться, когда нет времени", trust: "study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8449772", text: "Минимум 4 подхода на мышцу в неделю, большие движения. Разминка по упражнению, растяжка нужна, если цель гибкость." },
  who: { title: "ВОЗ, 2020. Рекомендации по физической активности", trust: "practice", url: "https://www.ncbi.nlm.nih.gov/books/NBK566048/", text: "Силовые хотя бы 2 дня в неделю и 150–300 минут умеренной активности. После 65 ещё и равновесие 3 дня в неделю." },
  wendler: { title: "Волновая схема 5/3/1 Джима Вендлера", trust: "practice", url: "", text: "Работа от 90% расчётного максимума, три недели нарастания и неделя легче." },
  linear: { title: "Линейная прогрессия новичка 3×5", trust: "practice", url: "", text: "Новичок восстанавливается за 48 часов и может прибавлять вес почти каждую тренировку." },
  aha: { title: "Американская кардиологическая ассоциация, 2023. Силовые тренировки при болезнях сердца", trust: "practice", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11209834", text: "При контролируемом давлении годятся лёгкая и умеренная нагрузка и ровное дыхание. Боль в груди, головокружение или сильная одышка: остановиться и к врачу." },
  acsm_t2d: { title: "ACSM, 2022. Физическая активность при диабете 2 типа", trust: "practice", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8802999/", text: "Силовые 2–3 раза в неделю по 10–15 повторов. На инсулине держать рядом быстрые углеводы, беречь и осматривать стопы." },
  product: { title: "Решение приложения", trust: "product", url: "", text: "Осторожное рабочее правило. Точного числа в источниках нет." }
};

// data/tips.json
var tips_default = {
  personal: [{ text: "Постарайся сегодня лечь раньше: ты спишь меньше 7 часов, а после недосыпа сила ниже.", src: "craven" }, { text: "Стресс у тебя высокий. Спокойная прогулка 20–30 минут поможет восстановиться и не помешает росту.", src: "product" }, { text: "Работа у тебя тяжёлая, это тоже нагрузка. Сегодня дай ногам и спине отдохнуть.", src: "product" }, { text: "Ты много сидишь. Каждый час вставай на пару минут и пройдись.", src: "who" }, { text: "Отягощений нет? Прибавляй повторы и замедляй опускание. Мышцы растут похоже.", src: "plotkin" }, { text: "Для силы важна практика тяжёлых подходов. Между ними отдыхай 3 минуты и дольше, не торопись.", src: "loading" }, { text: "Для роста мышц важен недельный объём. Пропустил тренировку: не сливай две в одну, просто продолжай по очереди.", src: "pelland" }, { text: "При похудении держи рабочие веса: так тело сохраняет мышцы. Сегодня подойдёт спокойная ходьба.", src: "who" }, { text: "Когда форма меняется, вес на весах может стоять. Смотри на рабочие веса и на то, как сидит одежда.", src: "product" }, { text: "Для здоровья полезны 150 минут спокойной активности в неделю. Сегодня подойдёт прогулка.", src: "who" }, { text: "В первые месяцы сила растёт в основном от навыка. Повтори в голове технику одного движения из следующей тренировки.", src: "product" }, { text: "С большим опытом прибавки мельче. Лишний повтор за месяц тоже прогресс.", src: "product" }, { text: "После перерыва не догоняй старые веса. Прежний уровень обычно возвращается быстрее, чем набирался.", src: "product" }, { text: "В твоём возрасте техника важнее веса. Максимум на один раз не проверяй.", src: "who" }, { text: "Постой сегодня по 20 секунд на каждой ноге рядом с опорой: равновесие тоже тренируется.", src: "who" }, { text: "Береги колени: сегодня лучше ровная ходьба, чем лестницы и прыжки.", src: "product" }, { text: "Береги поясницу: не сиди долго без перерыва, тяжёлое поднимай близко к телу.", src: "product" }, { text: "Береги плечо: в день отдыха не вешай тяжёлую сумку на больную сторону.", src: "product" }, { text: "Дай отдых рукам: сегодня без долгой работы с тугими инструментами и тяжёлыми сумками.", src: "product" }, { text: "Держи экран на уровне глаз: шее легче.", src: "product" }, { text: "Береги тазобедренные суставы: меняй позу чаще и не сиди подолгу нога на ногу.", src: "product" }, { text: "Измерь сегодня давление в спокойном состоянии. Если оно выше обычного, перед тренировкой посоветуйся с врачом.", src: "product" }, { text: "Осмотри сегодня стопы: нет ли натёртостей и ранок. К тренировке приготовь быстрые углеводы.", src: "acsm_t2d" }, { text: "Если при обычной нагрузке появились боль в груди, одышка или головокружение, не жди тренировки и обратись к врачу.", src: "aha" }, { text: "Не натуживайся в быту: поднимая вещи, выдыхай на усилии.", src: "product" }, { text: "Твой спорт тоже нагрузка. Если выбираешь, что сделать первым в один день, начни с того, что сейчас важнее.", src: "product" }, { text: "Подтягивания растут от частой практики. На следующей тренировке опускайся с перекладины медленно, 3–5 секунд.", src: "product" }, { text: "Времени у тебя немного. Заранее реши, на каком месте в зале или дома начнёшь: сэкономишь 5 минут.", src: "iversen" }],
  common: [{ text: "Мышцы растут между тренировками. Лишний тяжёлый день сегодня не ускорит результат.", src: "mcr_interview" }, { text: "В следующий раз честно отметь запас повторов. По нему я считаю твой следующий вес.", src: "robinson" }, { text: "Не спеши между тяжёлыми подходами. Полный отдых сохраняет повторы.", src: "singer" }, { text: "Работать до отказа каждый раз не нужно: 1–2 повтора в запасе дают похожий рост и меньше усталости.", src: "refalo" }, { text: "Одна неудачная тренировка ничего не значит. Смотрим на несколько недель.", src: "mcr_books" }]
};

// data/expert.json
var expert_default = [
  { id: "start", group: "Начало", q: "С чего начать новичку?", keys: ["начат", "новичок", "новичк", "первый", "первая", "начина"], text: "Два-три занятия в неделю на всё тело. Одни и те же большие движения: присед, наклон, жим, тяга. Запас 2–3 повтора, вес растёт, только когда техника чистая.\nПервые недели сила растёт в основном от навыка, поэтому не меняй программу каждую неделю.", src: ["iversen", "pelland"] },
  { id: "freq", group: "Начало", q: "Сколько раз в неделю тренироваться?", keys: ["неделю", "часто", "частот", "дней", "раз"], text: "Для мышц важнее всего недельный объём, а не число дней. Два дня дают хороший результат, три-четыре удобнее, когда подходов много.\nБольше дней нужно, только если ты успеваешь восстановиться.", src: ["pelland", "ramos"] },
  { id: "time", group: "Начало", q: "Мало времени. Что делать?", keys: ["времени", "время", "мало", "минут", "быстро", "коротк", "успева"], text: "Оставь по одному движению на низ, жим и тягу. Минимум около 4 подходов на мышцу в неделю. Упражнения на разные мышцы можно чередовать: пока отдыхает одна, работает другая.\nРазминка только под первое движение.", src: ["iversen"] },
  { id: "break", group: "Начало", q: "Был перерыв. Как вернуться?", keys: ["перерыв", "пауз", "вернут", "возвращ", "отпуск", "болел", "болезн"], text: "Начни с меньшего веса и половины подходов. Прежний уровень обычно возвращается быстрее, чем набирался.\nПосле болезни с температурой дождись, пока силы вернутся, а при боли в груди, одышке или сердцебиении сначала к врачу.", src: ["product"] },
  { id: "warmup", group: "Начало", q: "Как разминаться?", keys: ["разминк", "размина", "разогре"], text: "3–5 минут лёгкого движения, затем 2–4 подводящих подхода в первом упражнении: вес растёт, повторы падают. Для следующих упражнений хватает одного лёгкого подхода.\nДолгая растяжка перед силовой не обязательна.", src: ["iversen"] },
  { id: "choose", group: "Начало", q: "Макроберт или современная программа?", keys: ["макроберт", "современ", "программ", "выбрат", "подойдёт", "подойдет"], text: "Макроберт: мало упражнений, два-три занятия, долгий медленный рост весов. Хорошо, когда мало времени и сил или нравится простота.\nСовременные схемы дают больше подходов и упражнений. Они выгодны, когда ты хорошо спишь и готов ходить чаще.", src: ["mcr_books", "pelland"] },
  { id: "weight", group: "Прогресс", q: "Когда прибавлять вес?", keys: ["прибав", "добав", "увелич", "вес", "прогресс"], text: "Когда во всех подходах сделан верх диапазона и осталось 1–2 повтора в запасе. Прибавляй самый маленький шаг, который позволяет оборудование.\nПрибавлять повторы так же полезно для мышц, как прибавлять вес.", src: ["plotkin", "robinson"] },
  { id: "plateau", group: "Прогресс", q: "Вес встал. Что делать?", keys: ["встал", "застой", "плато", "расту", "застря"], text: "Проверь по порядку: сон, пропуски, техника. Потом сбрось вес примерно на 10% и подойди к нему снова. Если не помогло, поменяй диапазон повторов или близкий вариант упражнения.\nОдна плохая тренировка застоем не считается.", src: ["mcr_books", "bell"] },
  { id: "failure", group: "Прогресс", q: "Нужно ли работать до отказа?", keys: ["отказ", "отказа", "предел", "максимум", "запас"], text: "Для мышц нужно подходить к отказу близко, но не каждый раз до конца. Запас 1–2 повтора даёт похожий рост и меньше усталости. Для силы запас почти не мешает.\nДо отказа без страховки не работай в приседе и жиме лёжа.", src: ["robinson", "refalo"] },
  { id: "sets", group: "Прогресс", q: "Сколько подходов делать?", keys: ["подход", "объём", "обьем", "объем", "сетов"], text: "Заметный эффект начинается примерно с 4 подходов на мышцу в неделю. От 5 до 10 дают лучшую отдачу на подход. Больше тоже работает, но каждый следующий подход добавляет меньше.", src: ["pelland"] },
  { id: "reps", group: "Прогресс", q: "Сколько повторов делать?", keys: ["повтор", "повторен", "диапазон"], text: "Мышцы растут и от 6, и от 20 повторов, если подход к концу тяжёлый. Для максимума на один раз нужны тяжёлые подходы по 1–5.\nВ мелких упражнениях удобнее 10–20: суставам легче.", src: ["loading", "plotkin"] },
  { id: "rest", group: "Прогресс", q: "Сколько отдыхать между подходами?", keys: ["отдых", "отдыха", "между", "пауза"], text: "В больших движениях 2–3 минуты, в мелких 60–90 секунд. Слишком короткий отдых крадёт повторы. Долгий ничему не вредит, кроме времени.", src: ["singer"] },
  { id: "max", group: "Прогресс", q: "Как увеличить жим, присед или тягу?", keys: ["жим", "жиме", "жать", "лёжа", "лежа", "присед", "становая", "становую", "тяга", "тягу", "1пм", "максимал", "рекорд", "пожать"], text: "Сила растёт в том движении, которое тренируешь. Нужны тяжёлые подходы и практика этого движения чаще одного раза в неделю, плюс мышцы, которые ему помогают.\nМаксимум проверяй редко, после отдыха и со страховкой.", src: ["loading", "haugen"] },
  { id: "deload", group: "Прогресс", q: "Когда нужна разгрузка?", keys: ["разгруз", "устал", "усталост", "перетрен"], text: "Когда несколько тренировок подряд падают повторы, пропало желание и хуже сон. Неделя с половиной подходов обычно помогает. Полностью бросать не нужно.", src: ["bell"] },
  { id: "sleep", group: "Восстановление", q: "Как сон влияет на силу?", keys: ["сон", "сна", "спать", "недосып", "высып"], text: "После плохой ночи работоспособность ниже в среднем на несколько процентов, а сила страдает меньше. Одна такая ночь не повод пропускать, сделай на подход меньше.\nПостоянный недосып уже повод сократить число тренировок.", src: ["craven"] },
  { id: "sore", group: "Восстановление", q: "Мышцы болят. Можно тренироваться?", keys: ["болят", "крепатура", "забил", "ломит"], text: "Тупая боль в мышцах через день-два после нагрузки обычна. Можно тренировать другую часть тела или ту же легче, если после разминки становится лучше.\nРост мышц не требует боли. Тёмная моча, сильный отёк или резкая слабость: срочно к врачу.", src: ["product"] },
  { id: "cardio", group: "Восстановление", q: "Можно ли совмещать силовые и бег?", keys: ["бег", "бега", "бегат", "кардио", "велосипед", "дорожк", "выносл"], text: "Можно. Для здоровья советуют 150–300 минут умеренной активности в неделю вместе с двумя силовыми. Тяжёлые ноги и длинный бег лучше разводить по разным дням.\nЕсли в один день, сначала то, что для тебя важнее.", src: ["who"] },
  { id: "stress", group: "Восстановление", q: "Нет сил и настроения. Идти?", keys: ["лень", "настроен", "мотивац", "сил", "стресс", "нехочу"], text: "Приди и сделай разминку и первое упражнение. Если стало лучше, продолжай. Если нет, уйди: лёгкое занятие тоже поддерживает результат.\nРегулярность важнее идеальной тренировки.", src: ["product"] },
  { id: "stretch", group: "Восстановление", q: "Нужна ли растяжка?", keys: ["растяж", "гибк", "подвижн", "шпагат"], text: "Нужна, если хочешь гибкость или тебе не хватает амплитуды в упражнении. По 20–45 секунд, без боли, лучше после тренировки или отдельно.\nСиловые с полной амплитудой тоже улучшают подвижность. Упражнения есть в библиотеке, фильтр «Подвижность».", src: ["iversen"] },
  { id: "pain", group: "Боль и суставы", q: "Болит во время упражнения. Что делать?", keys: ["болит", "боль", "больно", "травм"], text: "Останови подход. Уменьши вес, сократи амплитуду или замени движение. Боль до 3 из 10, которая не растёт и проходит к утру, обычно терпима.\nК врачу: острая боль, онемение, слабость в руке или ноге, отёк, боль ночью. Боль в груди: вызывай скорую.", src: ["product"] },
  { id: "back", group: "Боль и суставы", q: "Болит поясница", keys: ["поясниц", "спина", "спину", "спины", "грыж"], text: "Чаще помогает не покой, а подобранная нагрузка: упражнения с опорой, ягодицы, спокойный корпус. Наклоны с большим весом временно убери.\nЕсли боль отдаёт в ногу, есть онемение или слабость, сначала врач. Нарушение мочеиспускания или онемение в паху: срочно.", src: ["product"] },
  { id: "knee", group: "Боль и суставы", q: "Болят колени", keys: ["колен", "колени", "коленн"], text: "Сократи глубину до безболезненной, замедли опускание, перенеси часть работы на ягодицы и заднюю поверхность. Прыжки и выпады с весом временно убери.\nОтёк, заклинивание, ощущение что колено подкашивается: к врачу.", src: ["product"] },
  { id: "shoulder", group: "Боль и суставы", q: "Болит плечо", keys: ["плеч", "плечо", "плечи"], text: "Попробуй гантели ладонями друг к другу, меньшую глубину и жим под небольшим наклоном. Тяг должно быть не меньше, чем жимов.\nБоль ночью, резкая слабость или боль после падения: к врачу.", src: ["product"] },
  { id: "belt", group: "Боль и суставы", q: "Нужны ли пояс, лямки, бинты?", keys: ["пояс", "лямк", "бинт", "перчат", "экипир"], text: "Новичку не нужны. Пояс помогает создать давление в животе в тяжёлых приседах и тягах, но технику не заменяет. Лямки уместны, когда хват сдаётся раньше спины.\nНаучись сначала поднимать без них.", src: ["product"] },
  { id: "women", group: "Для кого", q: "Женщинам нужна другая программа?", keys: ["женщин", "девушк", "женск", "перекач"], text: "Правила роста одинаковые: относительно старта мышцы растут похоже. Отличаются обычно цели, поэтому в женских версиях больше подходов на ягодицы и ноги.\nСлучайно «перекачаться» не получится: большие мышцы набирают годами.", src: ["sexes", "glutes"] },
  { id: "cycle", group: "Для кого", q: "Менять ли тренировки по циклу?", keys: ["цикл", "месячн", "менструац", "критическ", "пмс"], text: "Пока нет надёжных данных, что фаза цикла заметно меняет силу или рост мышц. План по календарю не нужен.\nСмотри на самочувствие: если тяжело, сделай меньше подходов. Если цикл пропал или боль сильная, обсуди это с врачом.", src: ["cycle"] },
  { id: "glutes", group: "Для кого", q: "Как накачать ягодицы?", keys: ["ягодиц", "попа", "попу", "попы"], text: "Нужны три вида движений: мост, наклон и присед с выпадом. Мост и присед растят ягодицы похоже, но присед сильнее грузит бёдра.\nТренируй два-три раза в неделю и записывай веса.", src: ["glutes", "pelland"] },
  { id: "men", group: "Для кого", q: "Мужская программа чем отличается?", keys: ["мужчин", "мужск", "парн"], text: "Акцентами: больше подходов на грудь, спину, плечи и руки. Ноги остаются в каждой программе.\nПравила прибавки и восстановления те же, что у женщин.", src: ["sexes"] },
  { id: "age", group: "Для кого", q: "Можно ли начинать после 50?", keys: ["возраст", "50", "60", "пожил", "старш", "пенси"], text: "Можно и нужно: сила и мышцы растут в любом возрасте. Больше повторов, плавное начало, устойчивые упражнения. После 65 добавь равновесие три дня в неделю.\nПри болезнях сердца, давлении или диабете сначала согласуй нагрузку с врачом.", src: ["who"] },
  { id: "teen", group: "Для кого", q: "Можно ли подросткам в зал?", keys: ["подрост", "14", "15", "16", "ребён", "ребен", "школьник"], text: "Можно, если нагрузка по силам и техника правильная. Умеренный вес, 8–15 повторов, без проверок максимума.\nХорошо, когда первые занятия проходят с тренером. Приложение рассчитано на возраст от 14 лет.", src: ["who"] },
  { id: "fatloss", group: "Для кого", q: "Как тренироваться, чтобы похудеть?", keys: ["похуд", "жир", "сброс", "рельеф", "сушк", "живот"], text: "Силовые сохраняют мышцы, поэтому веса не снижай. Добавь ходьбу или другую спокойную активность. Вес тела в основном решает питание, упражнение на пресс жир с живота не убирает.\nПитание приложение пока не ведёт.", src: ["who", "iversen"] },
  { id: "home", group: "Дом, улица, зал", q: "Можно ли накачаться дома?", keys: ["дома", "домашн", "дом", "без", "оборудован"], text: "Да, если подходы к концу тяжёлые. Усложняй движение: одна нога, медленнее вниз, пауза, рюкзак с весом. Труднее всего дома нагрузить спину: выручают турник, резинка или гантель.", src: ["plotkin", "pushups", "bands"] },
  { id: "street", group: "Дом, улица, зал", q: "Как тренироваться на площадке?", keys: ["площадк", "улиц", "турник", "брусь", "воркаут"], text: "Подтягивания и брусья дают верх тела, присед на одной ноге и выпады дают ноги. Сначала повторы, потом сложнее вариант.\nВ мороз и на мокрых перекладинах будь осторожнее: разминка дольше, хват надёжнее.", src: ["plotkin", "pushups"] },
  { id: "machines", group: "Дом, улица, зал", q: "Тренажёры или свободный вес?", keys: ["тренажёр", "тренажер", "свободн", "блок", "кроссовер"], text: "Мышцы растут одинаково. Сила больше растёт в том движении, которое тренируешь. Тренажёр проще освоить, свободный вес учит держать корпус.\nМожно сочетать.", src: ["haugen"] },
  { id: "pullups", group: "Дом, улица, зал", q: "Как научиться подтягиваться?", keys: ["подтягив", "подтян"], text: "Два-три раза в неделю: вис с опусканием лопаток, медленные опускания по 3–5 секунд, горизонтальные подтягивания. Помощь резинкой уменьшай постепенно.\nКаждый повтор без рывка.", src: ["plotkin"] },
  { id: "pushups", group: "Дом, улица, зал", q: "Как увеличить отжимания?", keys: ["отжиман", "отжат"], text: "Делай несколько подходов по половине или двум третям от максимума два-три раза в неделю. Когда лёгкий вариант стал лёгким, переходи к более трудному.\nПри похожей нагрузке отжимания растят грудь и трицепс близко к жиму.", src: ["pushups"] },
  { id: "technique", group: "Дом, улица, зал", q: "Как проверить технику?", keys: ["техник", "правильн"], text: "Сними подход сбоку на телефон и сравни с тремя шагами в карточке упражнения. Все повторы должны выглядеть одинаково. Последний повтор кривой: вес великоват.\nТяжёлые присед и тягу хорошо один раз показать тренеру.", src: ["mcr_books"] },
  { id: "partner", group: "Дом, улица, зал", q: "Как безопасно тренироваться в одиночку?", keys: ["один", "одному", "страхов", "безопас"], text: "В раме поставь упоры чуть ниже нижней точки. Жим лёжа без упоров и страховки не доводи до отказа и не закрывай блины замками, чтобы их можно было сбросить.\nС гантелями проще: их можно опустить на пол.", src: ["mcr_books"] }
];

// data/body.json
var body_default = {
  front: [["chest", ["51.8 41.6 51.0 55.1 58.0 58.0 67.8 55.5 70.6 47.3 62.0 41.6", "29.8 46.5 31.4 55.5 40.8 58.0 48.2 55.1 47.8 42.0 37.6 42.0"]], ["obliques", ["68.6 63.3 67.3 57.1 58.8 59.6 60.0 64.1 60.4 83.3 65.7 78.8 66.5 69.8", "33.9 78.4 33.1 71.8 31.0 63.3 32.2 57.1 40.8 59.2 39.2 63.3 39.2 83.7"]], ["abs", ["56.3 59.2 58.0 64.1 58.4 78.0 58.4 92.7 56.3 98.4 55.1 104.1 51.4 107.8 51.0 84.5 50.6 67.3 51.0 57.1", "43.7 58.8 48.6 57.1 49.0 67.3 48.6 84.5 48.2 107.3 44.5 103.7 40.8 91.4 40.8 78.4 41.2 64.5"]], ["biceps", ["16.7 68.2 18.0 71.4 22.9 66.1 29.0 53.9 27.8 49.4 20.4 55.9", "71.4 49.4 70.2 54.7 76.3 66.1 81.6 71.8 82.9 69.0 78.8 55.5"]], ["triceps", ["69.4 55.5 69.4 61.6 75.9 72.7 77.6 70.2 75.5 67.3", "22.4 69.4 29.8 55.5 29.8 60.8 22.9 73.1"]], ["neck", ["55.5 23.7 50.6 33.5 50.6 39.2 61.6 40.0 70.6 44.9 69.4 36.7 63.3 35.1 58.4 30.6", "29.0 44.9 30.2 37.1 36.3 35.1 41.2 30.2 44.5 24.5 49.0 33.9 48.6 39.2 38.0 39.6"]], ["front-deltoids", ["78.4 53.1 79.6 47.8 79.2 41.2 75.9 38.0 71.0 36.3 72.2 42.9 71.4 47.3", "28.2 47.3 21.2 53.1 20.0 47.8 20.4 40.8 24.5 37.1 28.6 37.1 26.9 43.3"]], ["head", ["42.4 2.9 40.0 11.8 42.0 19.6 46.1 23.3 49.8 25.3 54.7 22.4 57.6 19.2 59.2 10.2 57.1 2.4 49.8 0.0"]], ["abductor", ["52.7 110.2 54.3 124.9 60.0 110.2 62.0 100.0 64.9 94.3 60.0 92.7 56.7 104.5", "47.8 110.6 44.9 125.3 42.0 115.9 40.4 113.1 39.6 107.3 38.0 102.4 34.7 93.9 39.6 92.2 41.6 99.2 43.7 105.3"]], ["quadriceps", ["34.7 98.8 37.1 108.2 37.1 127.8 34.3 137.1 31.0 132.7 29.4 120.0 28.2 111.4 29.4 100.8 32.2 94.7", "63.3 105.7 64.5 100.0 66.9 94.7 70.2 101.2 71.0 111.8 68.2 133.1 65.3 137.6 62.4 128.6 62.0 111.4", "38.8 129.4 38.4 112.2 41.2 118.4 44.5 129.4 42.9 135.1 40.0 146.1 36.3 146.5 35.5 140.0", "59.6 145.7 55.5 129.0 60.8 113.9 61.2 130.2 64.1 139.6 62.9 146.5", "32.7 138.4 26.5 145.7 25.7 136.7 25.7 127.3 26.9 114.3 29.4 133.5", "71.8 113.1 73.9 124.1 73.9 140.4 72.7 145.7 66.5 138.4 70.2 133.5"]], ["knees", ["33.9 140.0 34.7 143.3 35.5 147.3 36.3 151.0 35.1 156.7 29.8 156.7 27.3 152.7 27.3 147.3 30.2 144.1", "65.7 140.0 72.2 147.8 72.2 152.2 69.8 157.1 64.9 156.7 62.9 151.0"]], ["calves", ["71.4 160.4 73.5 153.5 76.7 161.2 79.6 167.8 78.4 187.8 79.6 195.5 74.7 195.5", "24.9 194.7 27.8 164.9 28.2 160.4 26.1 154.3 24.9 157.6 22.4 161.6 20.8 167.8 22.0 188.2 20.8 195.5", "72.7 195.1 69.8 159.2 65.3 158.4 64.1 162.4 64.1 165.3 65.7 177.1", "35.5 158.4 35.9 162.4 35.9 166.9 35.1 172.2 35.1 176.7 32.2 182.0 30.6 187.3 26.9 194.7 27.3 187.8 28.2 180.4 28.6 175.5 29.0 169.8 29.8 164.1 30.2 158.8"]], ["forearm", ["6.1 88.6 10.2 75.1 14.7 70.2 16.3 74.3 19.2 73.5 4.5 97.6 0.0 100.0", "84.5 69.8 83.3 73.5 80.0 73.1 95.1 98.4 100.0 100.4 93.5 89.4 89.8 76.3", "77.6 72.2 77.6 77.6 80.4 84.1 85.3 89.8 92.2 101.2 94.7 99.6", "6.9 101.2 13.5 90.6 18.8 84.1 21.6 77.1 21.2 71.8 4.9 98.8"]]],
  back: [["head", ["50.6 0.0 46.0 0.9 40.9 5.5 40.4 12.8 45.1 20.0 55.7 20.0 59.1 13.6 59.6 4.7 55.7 1.3"]], ["trapezius", ["44.7 21.7 47.7 21.7 47.2 38.3 47.7 64.7 38.3 53.2 35.3 40.9 31.1 36.6 39.1 33.2 43.8 27.2", "52.3 21.7 55.7 21.7 56.6 27.2 60.9 32.8 68.9 36.6 64.7 40.4 61.7 53.2 52.3 64.7 53.2 38.3"]], ["back-deltoids", ["29.4 37.0 23.0 39.1 17.4 44.3 18.3 53.6 24.3 49.4 27.2 46.4", "71.1 37.0 78.3 39.6 82.6 44.7 81.7 53.6 74.9 48.9 72.3 45.1"]], ["upper-back", ["31.1 38.7 28.1 48.9 28.5 55.3 34.0 75.3 47.2 71.1 47.2 66.4 36.6 54.0 33.6 41.3", "68.9 38.7 71.9 49.4 71.5 56.2 66.0 75.3 52.8 71.1 52.8 66.4 63.4 54.5 66.4 41.7"]], ["triceps", ["26.8 49.8 17.9 55.7 14.5 72.3 16.6 81.7 21.7 63.8 26.8 55.7", "73.6 50.2 82.1 55.7 86.0 73.2 83.4 82.1 77.9 63.0 73.2 55.7", "26.8 58.3 26.8 68.5 23.0 75.3 19.1 77.4 22.6 65.5", "72.8 58.3 77.0 64.7 80.4 77.4 76.6 75.3 72.8 68.9"]], ["lower-back", ["47.7 72.8 34.5 77.0 35.3 83.4 49.4 102.1 46.8 83.0", "52.3 72.8 65.5 77.0 64.7 83.4 50.6 102.1 53.2 83.8"]], ["forearm", ["86.4 75.7 91.1 83.4 93.2 94.0 100.0 106.4 96.2 104.3 88.1 89.4 84.3 83.8", "13.6 75.7 8.9 83.8 6.8 93.6 0.0 106.4 3.8 104.3 12.3 88.5 15.7 83.0", "81.3 79.6 77.4 77.9 79.1 84.7 91.1 103.8 93.2 108.9 94.5 104.7", "18.7 79.6 22.1 77.9 20.9 84.3 9.4 103.0 6.8 108.5 5.1 104.7"]], ["gluteal", ["44.7 99.6 30.2 108.5 29.8 118.7 31.5 126.0 47.2 121.3 49.4 114.9", "55.3 99.1 51.1 114.5 52.3 120.9 68.1 126.0 69.8 119.1 69.4 108.5"]], ["abductor", ["48.1 123.0 44.7 123.0 41.3 125.5 45.1 144.3 48.5 135.7 48.9 129.4", "51.9 122.6 55.7 123.4 59.1 126.0 54.9 144.3 51.9 136.2 51.1 129.4"]], ["hamstring", ["28.9 122.1 31.1 129.4 36.6 126.0 35.3 135.3 34.5 150.2 29.4 158.3 28.9 146.8 27.7 141.3 27.2 131.5", "71.5 121.7 69.4 128.9 63.8 126.0 65.5 136.6 66.4 150.2 71.1 158.3 71.5 147.7 72.8 142.1 73.6 131.9", "38.7 125.5 44.3 146.0 40.4 166.8 36.2 152.8 37.0 135.3", "61.7 125.5 63.4 136.2 64.3 153.2 60.0 166.8 56.2 146.4"]], ["knees", ["34.5 153.2 31.1 159.1 33.6 166.4 37.4 162.6", "66.4 153.6 63.0 163.0 66.8 166.4 69.4 159.1"]], ["calves", ["29.4 160.4 28.5 167.2 24.7 179.6 23.8 192.8 25.5 197.0 28.5 193.2 29.8 180.0 31.9 171.1 31.9 166.8", "37.4 165.1 35.3 167.7 33.2 171.9 31.1 180.4 30.2 191.9 34.0 200.0 38.7 190.6 39.1 168.9", "63.0 165.1 61.3 168.5 61.7 190.6 66.4 199.6 70.6 191.9 68.9 179.6 66.8 170.2", "70.6 160.4 72.3 168.5 75.7 179.1 76.6 192.8 74.5 196.6 72.3 193.6 70.6 179.6 68.1 168.1"]], ["calves", ["28.5 195.7 30.2 195.7 33.6 201.7 30.6 220.0 28.5 213.6 26.8 198.3"]], ["calves", ["69.8 195.7 71.9 195.7 73.6 198.3 71.9 213.2 70.2 219.6 67.2 202.1"]]]
};

// src/data.ts
var EXERCISES = exercises_default;
var PROGRAMS = programs_default;
var LABELS = labels_default;
var SOURCES = sources_default;
var TIPS = tips_default;
var TOPICS = expert_default;
var BODY = body_default;
var EX = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
var PROGRAM = Object.fromEntries(PROGRAMS.map((p) => [p.id, p]));

// src/engine.ts
var engine_exports = {};
__export(engine_exports, {
  LOADS: () => LOADS,
  NOT_VOLUME: () => NOT_VOLUME,
  RAMP: () => RAMP,
  RANGES: () => RANGES,
  approach: () => approach,
  assemble: () => assemble,
  bmi: () => bmi,
  candidates: () => candidates,
  cardiac: () => cardiac,
  choose: () => choose,
  down: () => down,
  e1rm: () => e1rm,
  eligible: () => eligible,
  enough: () => enough,
  expOf: () => expOf,
  explain: () => explain,
  fitTime: () => fitTime,
  fits: () => fits,
  gentle: () => gentle,
  limits: () => limits,
  makeItem: () => makeItem,
  minutes: () => minutes,
  owned: () => owned,
  pickDays: () => pickDays,
  pickN: () => pickN,
  recovery: () => recovery,
  rejected: () => rejected,
  score: () => score,
  screen: () => screen,
  seed: () => seed,
  spreadDays: () => spreadDays,
  strain: () => strain,
  usable: () => usable,
  validate: () => validate,
  volume: () => volume
});

// src/exercises.ts
var LOWER_SLOTS = /* @__PURE__ */ new Set(["squat", "lunge", "hinge", "ham", "glute", "leg_ext", "calf"]);
var isTime = (e) => e.unit === "sec";
var weighted = (e) => e.weighted;
var hasCable = (e) => e.equip.some((a) => a.includes("cable"));
var hasEquip = (e, own2) => e.equip.some((a) => a.every((x) => own2.has(x)));
function card(e) {
  return {
    ex: e.id,
    name: e.name,
    slot: e.slot,
    load: e.load,
    pics: e.pics,
    cable: hasCable(e),
    muscles: [[...e.main], [...e.help]],
    cues: [...e.cues],
    bad: e.mistake,
    start: e.start,
    breath: e.breath,
    easier: EX[e.easier]?.name ?? "",
    harder: EX[e.harder]?.name ?? "",
    skill: e.skill
  };
}
var EQUIPMENT = LABELS.equipment;
function owned(p) {
  const s = new Set(p.equipment);
  if (s.has("pullup_bar") || s.has("dip_bars") || s.has("trx") || s.has("barbell") && s.has("rack")) s.add("low_bar");
  return s;
}

// src/goals.ts
var goals_exports = {};
__export(goals_exports, {
  LIFTS: () => LIFTS,
  MAX: () => MAX,
  active: () => active,
  aim: () => aim,
  attempt: () => attempt,
  best1: () => best1,
  blocked: () => blocked,
  heavy: () => heavy,
  isReps: () => isReps,
  judge: () => judge,
  pace: () => pace,
  parse: () => parse,
  points: () => points,
  reached: () => reached,
  retarget: () => retarget,
  text: () => text,
  view: () => view
});

// src/util.ts
function round(x, n = 0) {
  if (!Number.isFinite(x)) return x;
  const k = 10 ** n, y = Math.abs(x) * k, tie = y % 1 === 0.5 && Number.isInteger(Math.abs(x) * 2 ** (n + 1));
  if (tie) {
    const f = Math.floor(y);
    return Math.sign(x) * (f % 2 ? f + 1 : f) / k;
  }
  return n === 0 ? Math.sign(x) * Math.round(Math.abs(x)) || 0 : Number(x.toFixed(n));
}
var int = Math.trunc;
function num(x) {
  if (x === 0) return "0";
  return String(round(x, Math.max(0, 5 - Math.floor(Math.log10(Math.abs(x)))))).replace(".", ",");
}
var kg = (x) => num(round(x, 2));
var MS = 864e5;
var ms = (d) => Date.parse(d + "T00:00:00Z");
var addDays = (d, n) => new Date(ms(d) + n * MS).toISOString().slice(0, 10);
var diffDays = (a, b) => Math.round((ms(a) - ms(b)) / MS);
var weekday = (d) => mod(ms(d) / MS + 3, 7);
var dayNumber = (d) => ms(d) / MS + 719163;
var isDay = (d) => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(ms(d)) && addDays(d, 0) === d;
var mod = (a, b) => (a % b + b) % b;
var sum = (a) => a.reduce((x, y) => x + y, 0);
var clone = (x) => JSON.parse(JSON.stringify(x));
var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function cmp(a, b) {
  for (let i = 0; i < a.length; i++) {
    if (a[i] < b[i]) return -1;
    if (a[i] > b[i]) return 1;
  }
  return 0;
}
function minBy(a, key) {
  let best, bk;
  for (const x of a) {
    const k = key(x);
    if (!bk || cmp(k, bk) < 0) {
      best = x;
      bk = k;
    }
  }
  return best;
}
function maxBy(a, key) {
  let best, bk;
  for (const x of a) {
    const k = key(x);
    if (!bk || cmp(k, bk) > 0) {
      best = x;
      bk = k;
    }
  }
  return best;
}
var sortBy = (a, key) => a.map((x) => [key(x), x]).sort((x, y) => cmp(x[0], y[0])).map((x) => x[1]);
var uniq = (a) => [...new Set(a)];
var isNum = (v) => typeof v === "number" && Number.isFinite(v);
var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var cut = (v, n) => [...String(v || "")].slice(0, n).join("");
var BrainError = class extends Error {
  fields;
  constructor(message, fields) {
    super(message);
    this.name = "BrainError";
    this.fields = fields;
  }
};

// src/goals.ts
var LIFTS = LABELS.goalLifts;
var MAX = 3;
var SECOND = { squat: ["squat", "hinge", "lunge", "leg_ext", "glute"], hpress: ["hpress", "ipress", "fly", "vpress"] };
var isReps = (lift) => !weighted(EX[lift]);
var text = (lift, t) => isReps(lift) ? `${LIFTS[lift].toLowerCase()} ${t.r} раз` : `${LIFTS[lift].toLowerCase()} ${num(t.w)} кг на ${t.r}`;
function parse(raw) {
  const out = {}, ok = (x, lo, hi) => isNum(x) && x >= lo && x <= hi;
  for (const [k, v] of Object.entries(isObj(raw) ? raw : {})) {
    if (!(k in LIFTS) || !isObj(v)) continue;
    const reps = isReps(k);
    if (reps && (!ok(v.r, 1, 200) || !Number.isInteger(v.r))) return { targets: {}, error: `${LIFTS[k]}: впиши число повторов` };
    if (!reps && (!ok(v.w, 1, 500) || !ok(v.r, 1, 20) || !Number.isInteger(v.r))) return { targets: {}, error: `${LIFTS[k]}: нужны вес и повторы от 1 до 20` };
    out[k] = { w: reps ? null : v.w, r: v.r, since: isDay(v.since) ? v.since : null, done: isDay(v.done) ? v.done : null };
  }
  if (Object.values(out).filter((t) => !t.done).length > MAX) return { targets: {}, error: `Одновременно можно вести до ${MAX} целей: иначе сил не хватит ни на одну` };
  return { targets: out, error: "" };
}
function blocked(lift, p, t) {
  const e = EX[lift], lim2 = limits(p);
  if (!hasEquip(e, owned(p))) return "нет нужного оборудования";
  const hit = e.avoid.filter((x) => lim2.has(x)).sort();
  if (hit.length) return "нагружает " + hit.map((x) => LABELS.limits[x]).join(", ");
  if (e.axial && p.age < 16) return "штанга на спине и с пола только с 16 лет";
  if (e.axial && gentle(p)) return "слишком тяжёлая нагрузка при твоём здоровье";
  if (["pullup", "dips", "pushup"].includes(lift) && !usable(e, p)) return { pullup: "сначала нужны 5 подтягиваний", dips: "сначала нужны 20 отжиманий от пола", pushup: "сначала нужны 6 отжиманий от пола" }[lift];
  if (t && (e.load === "pair" || e.load === "single") && p.db_max && t.w > p.db_max) return `самые тяжёлые гантели у тебя ${num(p.db_max).replace(",", ".")} кг`;
  if (t && !isReps(lift)) {
    const lo = gentle(p) ? 8 : p.age < 18 || p.age >= 55 ? 5 : 1;
    if (t.r < lo) return `для твоего возраста и здоровья цель ставим от ${lo} повторов, без проверки максимума`;
  }
  return "";
}
var active = (p) => Object.fromEntries(Object.entries(p.targets ?? {}).filter(([k, t]) => !t.done && !blocked(k, p, t)));
var heavy = (p) => Object.entries(active(p)).filter(([k, t]) => !isReps(k) && t.r <= 5).map((x) => x[0]);
function zone(t, p, prog) {
  if (t.r <= 5) return expOf(p) === "novice" ? [5, 8] : prog.kind === "mcrobert" ? [4, 6] : [3, 6];
  return [Math.max(5, t.r - 2), t.r + 2];
}
function build(old, lift, p, prog, lo, hi, sets = old.sets) {
  const it = makeItem(old.key, { slot: old.slot, sets, lo, hi, main: true, opt: false }, EX[lift], prog, p);
  if (old.ex === lift) {
    it.best = old.best;
    if (old.e1 && weighted(EX[lift])) seed(it, old.e1);
    else if (it.mode === "reps") {
      it.target = Math.max(it.lo, Math.min(it.hi, old.target));
      it.w = old.w;
    }
  }
  return it;
}
function aim(sessions, p, prog, n, banned = []) {
  const goals = Object.fromEntries(Object.entries(active(p)).filter(([k]) => !banned.includes(k)));
  const sig = (k) => [goals[k].w, goals[k].r], big = heavy(p);
  for (const s of sessions) {
    const keep = [];
    for (const i of s.items) {
      const g = i.goal || i.goal2;
      if (!g || g in goals && i.sig?.[0] === goals[g].w && i.sig?.[1] === goals[g].r) keep.push(i);
      else if (i.was) {
        const was = clone(i.was);
        if (was.ex === i.ex && i.e1 && weighted(EX[i.ex])) {
          was.best = i.best;
          seed(was, i.e1);
        }
        keep.push(was);
      }
    }
    s.items = keep;
  }
  const has = (s, g) => s.items.some((i) => i.ex === g), put = (s, old, it) => {
    it.was = old;
    s.items[s.items.indexOf(old)] = it;
  };
  for (const [g, t] of Object.entries(goals)) {
    const e = EX[g], slot = e.slot, have = sessions.flatMap((s) => s.items.map((i) => [s, i]));
    if (!have.some(([, i]) => i.goal === g)) {
      const free = have.filter(([, i]) => !i.goal && !i.goal2 && (i.lo !== 20 || i.ex === g));
      let same2 = free.filter(([, i]) => i.ex === g);
      if (!same2.length) same2 = free.filter(([s, i]) => i.slot === slot && !has(s, g));
      let [lo, hi] = zone(t, p, prog), it;
      const place = minBy(same2, ([, i]) => [!i.main, i.lo]);
      if (place) {
        const [s, old] = place;
        const fixed = old.lo === 20 || (old.mode === "wave" && old.lo === 3 || old.mode === "linear" && old.lo === 5) && t.r <= 5;
        if (fixed || isReps(g)) {
          lo = old.lo;
          hi = old.hi;
        }
        it = build(old, g, p, prog, lo, hi, fixed || prog.kind === "mcrobert" ? old.sets : Math.max(3, old.sets));
        put(s, old, it);
      } else {
        const s = minBy(sessions.filter((s2) => !has(s2, g)), (s2) => [minutes(s2.items)]);
        if (!s) continue;
        it = makeItem(`${sessions.indexOf(s)}:${g}:g`, { slot, sets: prog.kind === "mcrobert" ? 2 : 3, lo, hi, main: true, opt: false }, e, prog, p);
        s.items.splice(1, 0, it);
      }
      it.goal = g;
      it.sig = sig(g);
      if (isReps(g)) it.hi = Math.max(it.hi, t.r);
      else if (t.r <= 5) it.rest = Math.max(it.rest, 180);
    }
    const group = SECOND[slot];
    if (big.includes(g) && group && prog.kind === "modern" && prog.mode !== "linear" && n >= 3 && expOf(p) !== "novice" && recovery(p)[0]) {
      const days2 = sessions.filter((s2) => has(s2, g));
      if (days2.length * n / sessions.length >= 1.5) continue;
      const rate = (s2) => [s2.items.filter((i) => group.includes(i.slot)).length, -minutes(s2.items)];
      const s = maxBy(sessions.filter((s2) => !days2.includes(s2)), rate);
      if (!s || !rate(s)[0]) continue;
      const old = s.items.find((i) => i.slot === slot && i.main && !i.goal);
      let it;
      if (old) put(s, old, it = build(old, g, p, prog, 6, 8));
      else s.items.splice(1, 0, it = makeItem(`${sessions.indexOf(s)}:${g}:g`, { slot, sets: 2, lo: 6, hi: 8, main: true, opt: false }, e, prog, p));
      if (it.mode === "wave") it.mode = "double";
      it.goal2 = g;
      it.sig = sig(g);
    }
  }
}
function retarget(st0, p, prog) {
  const st = clone(st0);
  aim(st.sessions, p, prog, st.n, st.banned);
  for (const s of st.sessions) fitTime(s.items, p.session_min);
  if (!st.attempt || !(st.attempt in active(p))) st.attempt = null;
  return st;
}
function best1(log, sets = log.sets) {
  const rir = Math.min(log.rir || 0, 4), v = sets.map((s, i) => s.w && s.r > 0 && s.r <= 20 ? e1rm(s.w, s.r + (i === sets.length - 1 ? rir : 0)) : 0).filter(Boolean);
  return v.length ? Math.max(...v) : null;
}
function points(lift, ws) {
  const out = [];
  for (const w of ws) {
    let best = 0;
    for (const it of w.plan.items) {
      const lg = w.logs?.[it.key];
      if (it.ex !== lift || !lg?.sets?.length) continue;
      best = Math.max(best, isReps(lift) ? Math.max(...lg.sets.map((s) => s.r)) : best1(lg) ?? 0);
    }
    if (best) out.push([w.day, round(best, 1)]);
  }
  return out;
}
function pace(all2, need2) {
  const pts = all2.slice(-12), d0 = pts[0]?.[0];
  if (!d0 || pts.length < 4 || diffDays(pts[pts.length - 1][0], d0) < 21) return "Срок посчитаю, когда наберётся хотя бы 4 тренировки за 3 недели.";
  const xs = pts.map((x) => diffDays(x[0], d0) / 7), mx = sum(xs) / xs.length, my = sum(pts.map((x) => x[1])) / pts.length;
  const k = sum(xs.map((x, i) => (x - mx) * (pts[i][1] - my))) / (sum(xs.map((x) => (x - mx) ** 2)) || 1);
  const left = need2 - Math.max(...pts.slice(-3).map((x) => x[1]));
  if (left <= 0) return "";
  if (k <= 0.02) return "Сейчас результат держится на месте, поэтому срок не называю.";
  const weeks = left / k;
  if (weeks > 52) return "При нынешнем темпе это больше года. Ориентируйся на ближайшую ступень.";
  return `Если темп сохранится, примерно ${Math.max(1, round(weeks * 0.8))}–${Math.max(2, round(weeks * 1.5))} нед. Обычно прибавка со временем замедляется.`;
}
function view(p, ws, st, today) {
  return Object.entries(p.targets ?? {}).map(([g, t]) => {
    const reps = isReps(g), why = blocked(g, p, t) || (st?.banned.includes(g) ? "в нём дважды была боль, поэтому я его заменил" : "");
    const need2 = reps ? t.r : e1rm(t.w, t.r), pts = points(g, ws), k = p.known[g];
    let base = reps ? g === "pullup" ? p.max_pullups : g === "pushup" ? p.max_pushups : null : null;
    if (k) base = round(e1rm(k.w, k.r), 1);
    const now = pts.length ? Math.max(...pts.slice(-3).map((x) => x[1])) : base, sessions = st?.sessions ?? [];
    const v = {
      lift: g,
      name: LIFTS[g],
      w: t.w,
      r: t.r,
      reps,
      since: t.since,
      done: t.done,
      blocked: why,
      need: round(need2, 1),
      now,
      source: pts.length ? "тренировкам" : base ? "анкете" : null,
      pts: pts.slice(-30),
      where: sessions.flatMap((s) => s.items.filter((i) => i.ex === g).map((i) => ({ name: s.name, sets: i.sets, lo: i.lo, hi: i.hi, mode: i.mode }))),
      pct: null,
      next: null,
      pace: "",
      can_try: false,
      pinned: sessions.some((s) => s.items.some((i) => i.goal === g)),
      trying: st?.attempt === g
    };
    if (now) {
      v.pct = t.done ? 100 : Math.min(99, int(now / need2 * 100));
      if (!t.done && now < need2) {
        const m = reps ? now + 1 : (int(now * 1.04 / 2.5) + 1) * 2.5;
        v.next = m < need2 * 0.985 ? Math.min(m, round(need2, 1)) : null;
      }
    }
    if (!t.done && !why) {
      v.can_try = pts.length > 0 && v.pinned && now >= (reps ? need2 - 1 : need2 * 0.98) && !gentle(p) && today >= (st?.try_after ?? "");
      v.pace = v.can_try ? "" : pace(pts, need2);
    }
    return v;
  });
}
var took = (ex, t, log) => (log?.sets ?? []).some((s) => s.r >= t.r && (isReps(ex) || (s.w || 0) >= t.w));
var reached = (p, plan, logs) => plan.items.filter((it) => {
  const t = p.targets?.[it.ex];
  return t && !t.done && took(it.ex, t, logs[it.key]);
}).map((it) => it.ex);
function attempt(it, t) {
  if (isReps(it.ex)) return [[{ w: null, r: t.r }], []];
  const goal = t.w, warm = EX[it.ex].load === "barbell" && goal > 40 ? [{ w: 20, r: 8 }] : [];
  for (const [k, r] of [[0.5, 5], [0.7, 3], [0.8, 2], [0.9, 1]]) {
    const w = down(it, goal * k);
    if (w < goal && (!warm.length || w > warm[warm.length - 1].w)) warm.push({ w, r });
  }
  return [[{ w: goal, r: t.r }], warm];
}
function judge(st, it, t, log, today) {
  const base = { key: it.key, ex: it.ex, name: EX[it.ex].name, src: "product", w: it.w, target: it.target, tm: it.tm };
  if (!log?.sets?.length) return { ...base, act: "skip", text: "Проверка пропущена. Она останется на следующую тренировку с этим упражнением." };
  st.attempt = null;
  if (took(it.ex, t, log)) return { ...base, act: "up", text: `Цель взята: ${text(it.ex, t)}. Можно ставить следующую.` };
  st.try_after = addDays(today, 21);
  return { ...base, act: "keep", text: "Пока не вышло, и это нормально. Рабочий план не меняю, проверим снова не раньше чем через 3 недели." };
}

// src/rules.ts
var rules = {};
function setRules(r) {
  delete rules.program;
  delete rules.exercise;
  Object.assign(rules, r);
}

// src/engine.ts
var LIMIT_RU = LABELS.limits;
var PRIORITY = LABELS.priorities;
var [QUADS, HAMS, GLUTES, CHEST, BACK, SHO, BI, TRI, CALF] = ["quadriceps", "hamstring", "gluteal", "chest", "upper-back", "front-deltoids", "biceps", "triceps", "calves"];
var SPORT_MUSCLES = { legs: /* @__PURE__ */ new Set([QUADS, HAMS, CALF]), upper: /* @__PURE__ */ new Set([BACK, SHO]) };
var CHOICES = {
  goal: Object.keys(LABELS.goals),
  sex: ["m", "f"],
  experience: Object.keys(LABELS.experience),
  layoff: ["none", "short", "long"],
  place: ["gym", "home", "outdoor", "mixed"],
  style: ["brief", "volume", "any"]
};
var RANGES = {
  age: [10, 90],
  height_cm: [120, 230],
  weight_kg: [30, 250],
  sleep_h: [3, 12],
  stress: [1, 5],
  job_load: [1, 5],
  sport_days: [0, 7],
  session_min: [20, 120]
};
function validate(raw) {
  const p = {}, err = {};
  for (const [k, allowed] of Object.entries(CHOICES)) {
    if (typeof raw[k] === "string" && allowed.includes(raw[k])) p[k] = raw[k];
    else err[k] = "Нужен ответ";
  }
  const number = (k, lo, hi, required = true) => {
    const v = raw[k];
    if (v == null && !required) p[k] = null;
    else if (!isNum(v) || v < lo || v > hi) err[k] = `Введи число от ${lo} до ${hi}`;
    else p[k] = v;
  };
  for (const [k, [lo, hi]] of Object.entries(RANGES)) number(k, lo, hi);
  const many = (k, allowed) => {
    const v = raw[k];
    if (!Array.isArray(v) || !v.length || v.some((x) => !allowed.includes(x))) err[k] = "Выбери хотя бы один вариант";
    else p[k] = sortBy([...new Set(v)].filter((x) => x !== "none"), (x) => [String(x)]);
  };
  many("health_flags", ["none", "heart", "pressure", "chest_pain", "surgery", "pregnancy", "hernia", "diabetes"]);
  many("limitations", ["none", ...Object.keys(LIMIT_RU)]);
  many("days", [0, 1, 2, 3, 4, 5, 6]);
  if (p.days && p.days.length < 2) err.days = "Выбери минимум два дня: одной тренировки в неделю для этих программ мало";
  many("equipment", ["none", ...LABELS.equipment.map((e) => e[0])]);
  many("priorities", ["none", ...Object.keys(PRIORITY)]);
  if ((p.priorities ?? []).length > 2) err.priorities = "Не больше двух";
  const kind = raw.sport_kind;
  p.sport_kind = typeof kind === "string" && kind in LABELS.sports && p.sport_days ? kind : null;
  number("max_pullups", 0, 60, false);
  number("max_pushups", 0, 200, false);
  const eq = new Set(p.equipment ?? []);
  if (eq.has("dumbbells") || eq.has("kettlebell")) number("db_max", 1, 100);
  if (eq.has("barbell")) number("bar_jump", 0.25, 10);
  p.doctor_ok = raw.doctor_ok === true;
  p.known = {};
  for (const [k, v] of Object.entries(isObj(raw.known) ? raw.known : {})) {
    if (!(k in LABELS.lifts)) continue;
    const o = isObj(v) ? v : {}, w = o.w == null || o.w === "" ? NaN : Number(o.w), r = o.r == null || o.r === "" ? NaN : int(Number(o.r));
    if (w >= 1 && w <= 500 && r >= 1 && r <= 30) p.known[k] = { w, r };
    else err.known = "Укажи и вес, и повторы от 1 до 30";
  }
  const t = parse(raw.targets);
  p.targets = t.targets;
  if (t.error) err.targets = t.error;
  return { profile: p, errors: err };
}
function screen(p) {
  if (p.age < 14) return { status: "too_young", text: "Приложение рассчитано на возраст от 14 лет. До этого лучше заниматься с тренером очно." };
  if (p.health_flags.includes("pregnancy")) return { status: "specialist", text: "Во время беременности и в первые месяцы после родов программу должен составить врач или специалист, который тебя видит. Приложение здесь не подходит." };
  if (p.health_flags.length && !p.doctor_ok) return { status: "doctor_first", text: "В анкете отмечено состояние, при котором силовые тренировки сначала согласуют с врачом. Когда получишь разрешение, отметь это в анкете, и я составлю программу." };
  return { status: "ok", text: "" };
}
var flag = (p, ...f) => p.health_flags.some((x) => f.includes(x));
var gentle = (p) => p.health_flags.length > 0 || p.age >= 65;
var bmi = (p) => p.weight_kg / (p.height_cm / 100) ** 2;
var limits = (p) => /* @__PURE__ */ new Set([...p.limitations, ...flag(p, "hernia") ? ["lower_back"] : []]);
var cardiac = (p) => flag(p, "heart", "chest_pain");
function strain(p) {
  const sleep = p.live?.sleep_h ?? p.sleep_h, stress = p.live?.stress ?? p.stress;
  let pts = 0;
  const why = [];
  const add = (v2, text2, show = 0.75) => {
    pts += v2;
    if (v2 >= show) why.push(text2);
  };
  const curve = [[5, 3], [6, 2], [6.5, 1.25], [7, 0.5], [7.5, 0.25], [8, 0]];
  let v = sleep <= 5 ? 3 : 0;
  for (let i = 0; i + 1 < curve.length; i++) {
    const [x0, y0] = curve[i], [x1, y1] = curve[i + 1];
    if (x0 < sleep && sleep <= x1) v = y0 + (y1 - y0) * (sleep - x0) / (x1 - x0);
  }
  const five = [0, 0.25, 0.5, 1, 2];
  add(v, `сон ${num(sleep)} ч${p.live ? " по опросам" : ""}`, 0.5);
  add(five[int(stress) - 1], "высокий стресс");
  add(five[int(p.job_load) - 1], "тяжёлая работа");
  const d = p.sport_days, kind = p.sport_kind;
  v = !d ? 0 : d < 2 ? 0.5 : d < 4 ? 1 : 2;
  add(kind === "light" ? v * 0.5 : kind === "fight" && d >= 2 ? v + 0.5 : v, `другой спорт ${d} дн. в неделю`, 0.5);
  const a = p.age;
  add(a < 40 ? 0 : a < 50 ? 0.25 : a < 60 ? 1 : 2, `возраст ${a}`);
  if (p.goal === "cut") add(1, "дефицит калорий при похудении");
  return [pts, why];
}
function recovery(p) {
  const [pts, why] = strain(p);
  return [pts >= 5 ? 0 : pts >= 2 ? 1 : 2, why];
}
function expOf(p) {
  const order = ["novice", "inter", "adv"];
  return order[Math.max(0, order.indexOf(p.experience) - (p.layoff === "long" ? 1 : 0))];
}
var LOADS = /* @__PURE__ */ new Set(["barbell", "dumbbells", "kettlebell", "cable", "leg_press", "press_machine", "smith", "hack"]);
var NOT_VOLUME = /* @__PURE__ */ new Set(["mob", "balance", "cond"]);
function enough(rule, p) {
  const v = rule.startsWith("pull") ? p.max_pullups : p.max_pushups;
  return rule.includes("<") ? (v || 0) < Number(rule.split("<")[1]) : v != null && v >= Number(rule.slice(4));
}
var CRUNCH = /* @__PURE__ */ new Set(["crunch", "crunch_cable", "rev_crunch", "leg_raise", "chair_knee", "ball_tuck", "heel_touch"]);
function unhealthy(e, p) {
  if (flag(p, "heart", "chest_pain", "pressure") && isTime(e) && ["abs", "side", "grip"].includes(e.slot)) return true;
  if (cardiac(p) && e.slot === "cond" && e.id !== "march" && e.id !== "bike") return true;
  return flag(p, "hernia", "surgery") && CRUNCH.has(e.id);
}
var fits = (e, p) => usable(e, { ...p, max_pullups: 60, max_pushups: 200 }) || usable(e, { ...p, max_pullups: null, max_pushups: null });
function usable(e, p) {
  const lim2 = limits(p), soft = gentle(p);
  if (!hasEquip(e, owned(p)) || e.avoid.some((x) => lim2.has(x)) || unhealthy(e, p)) return false;
  if (e.axial && (p.age < 16 || soft)) return false;
  if (e.skill === 3 && expOf(p) === "novice") return false;
  if (soft && ["shrimp", "archer", "slide_curl", "bulgarian", "leg_raise", "pike"].includes(e.id)) return false;
  if (e.impact && (soft || p.age >= 55 || p.layoff === "long" || bmi(p) >= 32)) return false;
  if (e.rare && e.skill >= 2 && soft) return false;
  if (e.skill === 3 && e.rare && p.age < 16) return false;
  if (e.need && !enough(e.need, p)) return false;
  if (rules.exercise && !rules.exercise(e, p)) return false;
  const pull2 = p.max_pullups, push = p.max_pushups;
  if (e.id === "pullup") return pull2 != null && pull2 >= 5;
  if (e.id === "neg_pullup") return pull2 == null || pull2 < 5;
  const min = { dips: 20, pushup: 6, pushup_feet: 25, archer: 45, pike: 12 }[e.id];
  if (min) return push != null && push >= min;
  if (e.id === "shrimp" || e.id === "slide_curl") return expOf(p) !== "novice";
  return true;
}
var BY_SLOT = {};
for (const e of EXERCISES) (BY_SLOT[e.slot] ??= []).push(e);
function candidates(slot, p, banned = []) {
  const soft = gentle(p) || p.age >= 60, db = p.db_max || 0, novice = expOf(p) === "novice", heavy2 = bmi(p) >= 30, push = p.max_pushups || 0;
  const out = [];
  (BY_SLOT[slot] ?? []).forEach((e, i) => {
    if (banned.includes(e.id) || !usable(e, p)) return;
    let s = i + (e.rare ? 10 : 0);
    if (e.load === "machine" && soft) s -= 8;
    if (e.load === "band") s += 3;
    if (e.load === "body" && ["squat", "hinge", "vpress", "hpress", "hpull", "vpull"].includes(slot)) {
      s += e.id !== "pullup" && e.id !== "dips" && !e.equip.some((a) => a.includes("trx")) ? 4 : 0;
      if (["snow_angel", "prone_row", "wall_slide"].includes(e.id)) s += 20;
    }
    if ((e.id === "goblet" || e.id === "db_rdl") && db < 0.2 * p.weight_kg) s += 12;
    if (e.load === "barbell" && ["vpress", "hpress", "ipress", "biceps"].includes(slot) && novice && p.weight_kg < 60) s += 9;
    if (heavy2) s += e.load === "body" && (e.slot === "squat" || e.slot === "lunge") && e.skill >= 2 ? 8 : e.load === "machine" ? -3 : 0;
    if (e.id in p.known) s -= 6;
    if (slot === "hpress" && e.id === "incline_pushup" && push >= 6) s += 15;
    if (e.id === "pushup" && push >= 25) s += 6;
    if (e.id === "wall_sit") s += 25;
    if (e.id === "bw_squat" && !novice) s += 6;
    if (e.id === "bridge" && !novice) s += 6;
    out.push([s, i, e]);
  });
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
}
function stepOf(e, p) {
  if (e.load === "barbell") return p.bar_jump || 2.5;
  if (e.load === "machine") return e.slot === "squat" || e.slot === "calf" ? 5 : 2.5;
  return (p.db_max || 50) <= 12 || ["lat_raise", "rear", "rotator"].includes(e.slot) ? 1 : 2;
}
var e1rm = (w, reps) => reps <= 1 ? w : w * (1 + reps / 30);
var down = (it, w) => Math.max(it.floor, round(int(w / it.step + 1e-6) * it.step, 2));
function tune(sl, prog, p) {
  let { lo, hi } = sl;
  const main = sl.main, g = p.goal;
  if (lo === hi || prog.mode === "linear" || prog.mode === "wave" && main) return sl;
  if (g === "strength" && main && hi > 6) {
    lo = Math.max(4, lo - 2);
    hi = Math.max(lo + 2, hi - 2);
  } else if (g === "cut" && main && hi > 8) hi = Math.max(lo + 2, hi - 2);
  else if (g === "recomp" && !main) {
    lo = Math.min(lo + 2, hi);
    hi = hi <= 15 ? hi + 2 : hi;
  } else if (g === "health") {
    lo = Math.min(lo + 2, hi);
    hi = hi <= 15 ? hi + 3 : hi;
  }
  return { ...sl, lo, hi };
}
function makeItem(key, sl, e, prog, p) {
  let { lo, hi } = sl, mode = prog.mode;
  const main = sl.main, step = stepOf(e, p), soft = gentle(p);
  if (["body", "band", "time"].includes(e.load) || isTime(e)) {
    lo = e.lo;
    hi = e.hi;
    mode = isTime(e) ? "time" : "reps";
  } else {
    if ((p.age < 18 || p.age >= 55 || soft) && (hi < 12 || lo < 8) && !(lo === 20 && hi === 20)) {
      lo = Math.max(lo, 8);
      hi = Math.max(hi, 12);
    }
    if (flag(p, "heart", "chest_pain", "surgery", "diabetes") && lo < 10) {
      lo = 10;
      hi = Math.max(hi, 15);
    }
    if (hasCable(e) && hi < e.lo + 2) {
      lo = e.lo;
      hi = Math.max(hi, e.lo + 4);
    }
    if (mode === "wave" && !(main && lo === 3)) mode = "double";
    if (mode === "linear" && lo !== hi) mode = "double";
    if (lo === hi && (mode === "cycle" || mode === "double")) mode = "linear";
    if (mode === "cycle" && (!main || step > (LOWER_SLOTS.has(e.slot) ? 2.5 : 1))) mode = "double";
  }
  let rir = soft ? Math.max(prog.rir, 3) : prog.rir;
  if (cardiac(p) || flag(p, "surgery")) rir = Math.max(rir, 4);
  else if (recovery(p)[0] === 0 && sl.lo !== sl.hi) rir = Math.min(4, rir + 1);
  const it = {
    key,
    ex: e.id,
    slot: sl.slot,
    main,
    opt: sl.opt,
    mode,
    lo,
    hi,
    sets: sl.sets,
    rir,
    rest: prog.rest[main ? 0 : 1],
    w: null,
    target: lo,
    step,
    stall: 0,
    e1: null,
    best: null,
    ramp: null,
    base: null,
    tm: null,
    wave: 0,
    pains: 0,
    n: 0,
    floor: e.load === "barbell" && e.id !== "curl_bb" ? 20 : step,
    cap: e.load === "pair" || e.load === "single" ? p.db_max ?? null : null
  };
  if (p.goal === "strength" && main) it.rest = Math.max(it.rest, Math.min(240, it.rest + 30));
  else if (p.goal === "health" || p.goal === "cut" && !main) it.rest = it.rest > 60 ? Math.max(60, it.rest - 15) : it.rest;
  if (soft) it.rest = Math.max(it.rest, main ? cardiac(p) ? 150 : 120 : 75);
  const k = p.known[e.id];
  if (k && weighted(e)) seed(it, e1rm(k.w, k.r) * { none: 1, short: 0.9, long: 0.8 }[p.layoff]);
  const start = (x) => {
    it.target = Math.min(it.hi, Math.max(lo, int(x)));
  };
  if (["pushup", "pushup_feet", "incline_pushup"].includes(e.id) && p.max_pushups) start(p.max_pushups * 0.65);
  if (e.need && !isTime(e)) start(((e.need.startsWith("pull") ? p.max_pullups : p.max_pushups) || 0) * 0.5);
  if (e.id === "pullup") start((p.max_pullups || 0) * 0.7);
  return it;
}
function seed(it, e1) {
  it.e1 = round(e1, 1);
  if (it.mode === "wave") {
    it.tm = Math.max(it.floor, round(round(e1 * 0.9 / it.step) * it.step, 2));
    return;
  }
  if (it.mode === "cycle") it.target = Math.floor((it.lo + it.hi) / 2);
  else if (it.mode === "double") it.target = it.lo + Math.floor((it.hi - it.lo) / 3);
  let w = down(it, e1 / (1 + (it.target + it.rir) / 30));
  if (it.cap && w > it.cap) {
    w = it.cap;
    it.target = int(Math.max(it.lo, Math.min(27, (e1 / w - 1) * 30 - it.rir)));
    it.hi = Math.max(it.hi, it.target + 3);
  }
  if (it.mode === "cycle") {
    it.base = w;
    it.ramp = 0;
    w = down(it, w * RAMP[0]);
  } else if (it.lo === 20 && it.hi === 20) w = down(it, w * 0.9);
  it.w = w;
}
var RAMP = [0.87, 0.91, 0.95, 0.98];
function minutes(items2, warm = 7) {
  let t = 0;
  for (const it of items2) {
    const work = it.hi === 20 && it.lo === 20 ? 90 : it.mode === "time" ? Math.max(40, it.target) : 40;
    t += it.sets * work + (it.sets - 1) * it.rest + (it.main && ["squat", "hinge", "hpress", "vpress"].includes(it.slot) ? 180 : 75);
  }
  return round(warm + t / 60);
}
function volume(sessions, perWeek) {
  const v = {}, k = perWeek / sessions.length;
  for (const s of sessions) for (const it of s.items) {
    const e = EX[it.ex];
    if (NOT_VOLUME.has(e.slot)) continue;
    for (const m of e.main) v[m] = (v[m] ?? 0) + it.sets * k;
    for (const m of e.help) v[m] = (v[m] ?? 0) + it.sets * k * 0.5;
  }
  return Object.fromEntries(Object.entries(v).map(([m, x]) => [m, round(x, 1)]));
}
function volumeTargets(p, prog) {
  const base = { novice: 6, inter: 9, adv: 12 }[expOf(p)] + { mass: 1, strength: -1, recomp: 0, health: -2, cut: -1 }[p.goal];
  let k = Math.max(0.6, 1 - 0.08 * strain(p)[0]);
  if (prog.gentle) k *= 0.7;
  return [Math.max(4, base * k), Math.max(8, base * k * 1.6)];
}
function fitTime(items2, limit) {
  let cut2 = 0;
  const remove = (it) => items2.splice(items2.indexOf(it), 1);
  while (minutes(items2) > limit) {
    const extra = items2.filter((i) => i.opt);
    if (extra.length) {
      const it = [...extra].reverse().find((i) => i.prio == null) ?? extra[extra.length - 1];
      cut2 += it.sets;
      remove(it);
      continue;
    }
    let big = items2.filter((i) => i.sets > 2);
    if (!big.length) big = items2.filter((i) => i.sets > 1 && !i.main);
    if (!big.length) big = items2.filter((i) => i.sets > 1);
    if (big.length) {
      maxBy(big, (i) => [i.sets, !i.main]).sets -= 1;
      cut2 += 1;
      continue;
    }
    if (items2.length <= 3) break;
    remove([...items2].reverse().find((i) => !i.goal) ?? items2[items2.length - 1]);
    cut2 += 1;
  }
  return cut2;
}
function pickN(prog, p) {
  let c = Math.min(p.days.length, [2, 4, 5][recovery(p)[0]]);
  if (expOf(p) === "novice") c = Math.min(c, 3);
  const ok = prog.per_week.filter((n) => n <= c);
  return ok.length ? Math.max(...ok) : null;
}
function eligible(prog, p) {
  const ex = expOf(p), rec = recovery(p)[0], lim2 = limits(p), soft = gentle(p);
  if (prog.sex !== "any" && prog.sex !== p.sex) return prog.sex === "f" ? "женская версия" : "мужская версия";
  if (p.age < prog.min_age || p.age > prog.max_age) return "не для твоего возраста";
  if (!(ex in prog.exp) && !(prog.gentle && (soft || p.age >= 60 || p.layoff === "long"))) return "рассчитана на другой опыт";
  if (prog.only_helps && !prog.helps.some((x) => lim2.has(x))) return "для тех, кого беспокоят " + (prog.helps.includes("knee") ? "колени" : prog.helps.includes("shoulder") ? "плечи" : "боли в пояснице");
  for (const r of prog.reps) if (!enough(r, p)) {
    const k = r.startsWith("pull") ? "подтягиваний" : "отжиманий";
    return r.includes("<") ? `для тех, у кого меньше ${r.split("<")[1]} ${k}` : `нужно от ${r.slice(4)} ${k} подряд`;
  }
  if (!(p.goal in prog.goals)) return "не под твою цель";
  if (rec < prog.min_recovery) return "требует лучшего восстановления";
  if (soft && !prog.gentle) return "слишком тяжёлая при твоём здоровье";
  if (prog.healthy && ["lower_back", "knee", "hip", "shoulder"].some((x) => lim2.has(x))) return "нагружает то, что тебя беспокоит";
  if (p.layoff === "long" && (prog.id === "mcr_squat20" || prog.id === "mod_ulppl5")) return "рано после большого перерыва";
  const own2 = owned(p);
  for (const need2 of prog.needs) if (!need2.split("|").some((x) => own2.has(x))) return "не хватает оборудования";
  if (pickN(prog, p) == null) {
    const m = Math.min(...prog.per_week);
    return p.days.length < m ? `нужно ${m} дн. в неделю` : "слишком часто для твоего восстановления";
  }
  const load = [...own2].some((x) => LOADS.has(x));
  if (prog.body_only && load) return "у тебя есть отягощения, с ними расти проще";
  if (!prog.body_only && !load && !prog.nw && prog.id !== "mod_start") return "нужны отягощения";
  return rules.program?.(prog, p) ?? "";
}
function assemble(prog, p, banned = [], extraSets = {}) {
  const n = pickN(prog, p) || Math.min(...prog.per_week);
  const everywhere = /* @__PURE__ */ new Set(), sessions = [], missing = [];
  let first = 0, total = 0;
  prog.sessions.forEach(({ name, slots }, si) => {
    const items2 = [], used = /* @__PURE__ */ new Set();
    for (const sl of slots) {
      let c = candidates(sl.slot, p, banned).filter((e2) => !used.has(e2.id));
      total++;
      if (!c.length && sl.slot === "ipress") c = candidates("hpress", p, banned).filter((e2) => !used.has(e2.id));
      if (!c.length) {
        if (sl.main) missing.push(sl.slot);
        continue;
      }
      const pref = c.find((e2) => e2.id === sl.prefer), soft = (sl.soft ?? []).map((i) => c.find((e2) => e2.id === i)).find(Boolean);
      let e;
      if (soft) {
        e = soft;
        first++;
      } else if (pref && !(gentle(p) && pref.axial)) {
        e = pref;
        first++;
      } else if (sl.alt && c.length > 1) {
        e = c.find((x) => !everywhere.has(x.id)) ?? c[0];
        first++;
      } else {
        e = c[0];
        if (!sl.prefer) first++;
      }
      used.add(e.id);
      everywhere.add(e.id);
      items2.push(makeItem(`${si}:${e.id}`, tune(sl, prog, p), e, prog, p));
    }
    sessions.push({ name, items: items2 });
  });
  for (const pr of p.priorities) for (const slot of PRIORITY[pr].slots.slice(0, 2)) {
    const have = sessions.flatMap((s2) => s2.items).filter((i) => i.slot === slot);
    for (const i of have) i.prio = pr;
    if (have.length && have.length * n / sessions.length >= 1) continue;
    const c = candidates(slot, p, banned);
    if (!c.length) continue;
    const s = minBy(sessions, (s2) => [minutes(s2.items)]), e = c.find((x) => !s.items.some((i) => i.ex === x.id));
    if (!e) continue;
    const it = makeItem(`${sessions.indexOf(s)}:${e.id}`, tune({ slot, sets: 2, lo: slot === "hpull" || slot === "vpull" ? 8 : 10, hi: 15, main: false, opt: true }, prog, p), e, prog, p);
    it.prio = pr;
    s.items.push(it);
  }
  aim(sessions, p, prog, n, banned);
  for (const [k, d] of Object.entries(extraSets)) for (const s of sessions) for (const i of s.items) if (i.key === k) i.sets = Math.max(1, i.sets + d);
  const tired = p.sport_days >= 2 ? SPORT_MUSCLES[p.sport_kind ?? ""] ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set();
  if (tired.size && prog.kind === "mcrobert") for (const s of sessions) {
    const i = maxBy(s.items.filter((i2) => EX[i2.ex].main.some((m) => tired.has(m)) && i2.sets > 1 && !i2.goal), (i2) => [i2.sets]);
    if (i) i.sets -= 1;
  }
  const cut2 = sum(sessions.map((s) => fitTime(s.items, p.session_min)));
  if (prog.kind === "modern" && prog.mode !== "linear") {
    const [loT, hiT] = volumeTargets(p, prog), of = (x) => PRIORITY[x].muscles;
    const prio = new Set(p.priorities.flatMap(of));
    const foc = /* @__PURE__ */ new Set([...prog.focus.flatMap(of), ...prog.focus.includes("glutes") ? [QUADS, HAMS] : []]);
    const ease = (m) => tired.has(m) && !prio.has(m) ? 0.7 : 1;
    const loK = (m) => ease(m) * (prio.has(m) ? 1.3 : !foc.size || foc.has(m) ? 1 : 0.7);
    const hiK = (m) => ease(m) * (foc.has(m) ? 1.5 : prio.has(m) ? 1.3 : 1);
    for (let r = 0; r < 14; r++) {
      const v = volume(sessions, n);
      const need2 = sortBy([CHEST, BACK, QUADS, HAMS, SHO, ...prio].map((m) => [(v[m] ?? 0) / (loT * loK(m)), m]), (x) => [x[0], x[1]]);
      let done2 = true;
      for (const [ratio, m] of need2) {
        if (ratio >= 1) break;
        const opts = sessions.flatMap((s) => s.items.filter((i) => EX[i.ex].main.includes(m) && !NOT_VOLUME.has(i.slot) && i.sets < (prog.gentle ? 3 : 4) && i.mode !== "wave").map((i) => ({ t: minutes(s.items), i, s })));
        for (const { i, s } of sortBy(opts, (x) => [x.i.sets, x.t])) {
          i.sets += 1;
          if (minutes(s.items) <= p.session_min) {
            done2 = false;
            break;
          }
          i.sets -= 1;
        }
        if (!done2) break;
      }
      if (done2) break;
    }
    const watched = /* @__PURE__ */ new Set([CHEST, BACK, QUADS, HAMS, SHO, GLUTES, BI, TRI]);
    for (let r = 0; r < 20; r++) {
      const over = new Set(Object.entries(volume(sessions, n)).filter(([m, x]) => x > hiT * hiK(m) && watched.has(m)).map((x) => x[0]));
      const i = maxBy(sessions.flatMap((s) => s.items).filter((i2) => EX[i2.ex].main.some((m) => over.has(m)) && i2.sets > 2 && i2.mode !== "wave" && !i2.prio && !i2.goal), (i2) => [i2.sets, !i2.main]);
      if (!i) break;
      i.sets -= 1;
    }
  }
  if (flag(p, "surgery")) for (const s of sessions) for (const i of s.items) i.sets = Math.min(i.sets, 2);
  return { program: prog.id, n, sessions, cut: cut2, missing, fit: first / Math.max(1, total), volume: volume(sessions, n), minutes: sessions.map((s) => minutes(s.items)) };
}
function score(prog, b, p, history = []) {
  const ex = expOf(p), rec = recovery(p)[0], own2 = owned(p), why = [], id = prog.id;
  const by = (o, other = 0) => o[id] ?? other;
  let s = prog.goals[p.goal] * 12 + (prog.exp[ex] ?? 0) * 9;
  if (prog.goals[p.goal] === 3) why.push(`Лучше всего работает на цель «${LABELS.goals[p.goal]}».`);
  if (prog.exp[ex] === 3) why.push({ novice: "Рассчитана на новичка: простая структура и быстрый прогресс.", inter: "Подходит под твой опыт: новичковые прибавки уже закончились.", adv: "Рассчитана на большой опыт." }[ex]);
  const act = Object.entries(active(p)), big = heavy(p).filter((g) => ["squat", "bench", "deadlift", "press"].includes(g));
  if (act.length) why.unshift("Ведёт к твоим целям: " + act.map(([g, t]) => text(g, t)).join(", ") + ".");
  if (big.length) s += by({ mod_wave: ex !== "novice" ? 24 : 0, mod_dup3: 14, mod_lp3: 10, mcr_core6: 10, mod_ul4: 5, mcr_split2: 4 }, -4);
  if (p.style !== "any") {
    if (prog.style === p.style) {
      s += 16;
      why.push(p.style === "brief" ? "Коротко и тяжело, как в твоём ответе." : "Много подходов, как в твоём ответе.");
    } else if (prog.style !== "any") s -= 14;
  }
  if (prog.kind === "mcrobert") s += 6 + (rec === 1 ? 4 : 0);
  else if (prog.style === "any" && p.style === "brief") s -= 6;
  if (prog.sex !== "any") {
    s += 3;
    why.push(p.sex === "f" ? prog.focus.some((x) => x === "glutes" || x === "legs") ? "Женская версия: больше подходов на ягодицы и ноги, верх в поддержке." : "Женская версия программы." : "Мужская версия программы.");
  }
  if (prog.places.length && p.place !== "mixed") {
    const ok = prog.places.includes(p.place);
    s += ok ? 3 : -16;
    if (ok) why.push({ gym: "Собрана под зал.", home: "Собрана для дома.", outdoor: "Собрана для площадки." }[p.place]);
  }
  if (prog.focus.length) {
    const hit = p.priorities.filter((x) => prog.focus.includes(x));
    s += hit.length ? 12 * hit.length : -12;
    if (hit.length) why.push("Сама построена вокруг твоего акцента: " + hit.map((x) => PRIORITY[x].name.toLowerCase()).join(", ") + ".");
  }
  if (prog.helps.length) {
    const hit = p.limitations.filter((x) => prog.helps.includes(x));
    if (hit.length) {
      s += 14;
      why.push("Бережёт " + hit.map((x) => LIMIT_RU[x]).join(", ") + ": нагрузка уходит в другие суставы.");
    }
  }
  if (prog.min_age >= 45 || prog.max_age <= 17) {
    s += prog.min_age >= 60 ? 26 : 14;
    why.push("Составлена под твой возраст.");
  }
  if (prog.sport) {
    s += p.sport_days >= 2 ? 18 : -14;
    if (p.sport_days >= 2) why.push("Дополняет твой основной спорт и не забирает силы у него.");
  }
  if (prog.lifts.length) {
    const hit = big.some((g) => prog.lifts.includes(g));
    s += hit ? big.length === 1 ? 30 : 6 : -22;
    if (hit) why.push("Всё подчинено одному движению, в котором у тебя цель.");
  }
  const rich = own2.has("barbell") && own2.has("dumbbells") && !p.limitations.length;
  s += by({ machines3: rich ? -8 : 0, travel: -20, db_gym3: rich ? -8 : 0, office3: p.job_load === 1 ? 6 : -10 });
  if (prog.kit.length) s += [...LOADS].some((x) => own2.has(x) && !prog.kit.includes(x)) ? -14 : 22;
  if (prog.nw && [...own2].some((x) => LOADS.has(x)) && !prog.only_helps && !prog.sport && prog.max_age > 17 && prog.min_age < 60) s -= 10;
  let gap = Math.min(p.days.length, [2, 3, 5][rec]) - b.n;
  if (ex === "novice" && rec) gap = Math.min(3, p.days.length) - b.n;
  s -= Math.max(0, gap) * (p.style === "brief" ? 3 : 7);
  const dn = `${b.n} ${b.n === 1 ? "тренировка" : b.n < 5 ? "тренировки" : "тренировок"} в неделю`;
  if (rec === 0) {
    s += prog.style === "brief" || prog.short || prog.gentle ? 10 : -12;
    why.push(`${dn}: при таком восстановлении больше не нужно.`);
  } else why.push(`${dn} помещаются в твои дни.`);
  if (rec === 1 && b.n >= 4) s -= 10;
  const total = sum(b.sessions.flatMap((x) => x.items.map((i) => i.sets))) + b.cut;
  s -= 45 * b.cut / Math.max(1, total);
  const a = Math.min(...b.minutes), z = Math.max(...b.minutes);
  if (z <= p.session_min) why.push(`Укладывается в ${p.session_min} минут: занятия ${a === z ? "по" : `от ${a} до`} ${z} мин.`);
  s -= 22 * (1 - b.fit) + 14 * b.missing.length;
  if (prog.short) s += p.session_min <= 40 ? 20 : -8;
  if (p.layoff === "long") s += by({ mod_start: 14, mcr_full: 8 }, -3);
  if (p.age >= 60) s += by({ mod_start: 25 });
  if (id === "mcr_super" && rec === 0) {
    s += 26;
    why.push("Самая экономная схема: шесть больших движений и ничего лишнего.");
  }
  if (id === "mcr_varied" && (p.age >= 40 || p.limitations.length)) {
    s += 14;
    why.push("Второй день мягче для спины и суставов.");
  }
  if (id === "mcr_pushpull" && p.limitations.some((x) => x === "shoulder" || x === "elbow")) {
    s += 18;
    why.push("Жимы собраны в один день, плечи и локти отдыхают неделю.");
  }
  if (id === "mcr_squat20") {
    const ready = rec === 2 && p.layoff === "none" && p.style === "brief" && p.goal === "mass" && "squat" in p.known && p.sport_days <= 1;
    s += ready ? 18 : -20;
    if (ready) why.push("Присед ты уже знаешь, восстановление хорошее. Можно взять тяжёлый блок на 6 недель.");
  }
  if (id === "mod_cable") {
    if (p.limitations.includes("lower_back")) {
      s += 12;
      why.push("Тросы дают нагрузку почти без сжатия спины.");
    }
    if (!own2.has("barbell") && !own2.has("dumbbells")) s += 24;
  }
  if (id === "mcr_core6" && p.sport_days >= 2) s += 12;
  if (id === "mod_dup3" && p.experience === "adv") s += 4;
  if (history.includes(id)) s -= 25;
  return [s, why];
}
function choose(p, history = [], banned = []) {
  const out = [];
  for (const prog of PROGRAMS) {
    if (eligible(prog, p)) continue;
    const b = assemble(prog, p, banned);
    if (sum(b.sessions.map((s2) => s2.items.length)) < 4) continue;
    const [s, why] = score(prog, b, p, history);
    out.push({ ...b, score: round(s, 1), why });
  }
  return sortBy(out, (x) => [-x.score]);
}
function approach(p, opts) {
  if (!opts.length) return null;
  const [rec, rw] = recovery(p), mcr = [], modern = [], best = PROGRAM[opts[0].program], d = p.days.length;
  if (p.style === "brief") mcr.push("твой выбор: «коротко и тяжело»");
  else if (p.style === "volume") modern.push("твой выбор: больше работы");
  if (rec === 0) mcr.push("восстановление слабое: " + rw.join(", "));
  else if (rec === 2) modern.push("ты хорошо восстанавливаешься, больший объём пойдёт в рост");
  if (d === 2) mcr.push("у тебя два дня в неделю");
  else if (d >= 3 && rec) modern.push(`у тебя ${d} удобных ${d < 5 ? "дня" : "дней"}, мышцы можно нагружать чаще`);
  if (p.session_min <= 40) mcr.push(`на тренировку всего ${p.session_min} минут`);
  if (p.sport_days >= 2) mcr.push("силы забирает другой спорт");
  if (best.gentle && (gentle(p) || p.age >= 60 || p.limitations.length || expOf(p) === "novice")) modern.push("нужен мягкий старт с большим запасом сил");
  else if (p.layoff === "long") modern.push("после долгого перерыва есть отдельная мягкая схема");
  if (heavy(p).length && opts.some((o) => ["mod_wave", "mod_dup3", "mod_lp3"].includes(o.program))) modern.push("цели на максимум нужна частая практика тяжёлых подходов");
  if (expOf(p) === "novice" && p.goal === "strength") modern.push("новичок может прибавлять вес почти каждую тренировку");
  if (![...owned(p)].some((x) => LOADS.has(x))) modern.push("без отягощений нужна лестница упражнений со своим телом");
  const top = (k) => opts.filter((o) => PROGRAM[o.program].kind === k).reduce((m, o) => m == null || o.score > m ? o.score : m, null);
  const kind = best.kind, a = top("mcrobert"), b = top("modern");
  let text2 = a == null || b == null ? "Второй подход тебе сейчас не подходит, причины смотри в списке ниже." : Math.abs(a - b) < 8 ? "Оба подхода подошли почти одинаково. Лучшую программу другого подхода найдёшь ниже." : "Перевес заметный, но другой подход тоже доступен ниже.";
  const [mine, other] = kind === "mcrobert" ? [mcr, modern] : [modern, mcr];
  if (!mine.length) mine.push(...opts[0].why.filter((w) => !w.includes("цел")).slice(0, 2).map((w) => w.charAt(0).toLowerCase() + w.slice(1).replace(/\.+$/, "")));
  if (p.style === (kind === "mcrobert" ? "brief" : "volume")) text2 = "Твой собственный выбор весит больше остальных ответов. Другой подход тоже доступен ниже.";
  else if (other.length > mine.length && PROGRAMS.some((x) => x.kind !== kind && eligible(x, p))) text2 = "Часть программ другого подхода отпала из-за твоих ограничений, оборудования или опыта, а эта подошла целиком.";
  return { kind, mcrobert: mcr, modern, text: text2 };
}
function spreadDays(days2, n, prefer = null) {
  days2 = [...days2].sort((a, b) => a - b);
  if (n >= days2.length) return days2;
  const all2 = [];
  const walk = (from, c) => {
    if (c.length === n) {
      all2.push(c);
      return;
    }
    for (let i = from; i < days2.length; i++) walk(i + 1, [...c, days2[i]]);
  };
  walk(0, []);
  return maxBy(all2, (c) => {
    const g = c.map((x, i) => mod(c[(i + 1) % c.length] - x, 7) || 7);
    return [Math.min(...g), -Math.max(...g), prefer != null && c.includes(prefer)];
  });
}
function pickDays(p) {
  const n = Math.min(p.days.length, [2, 4, 5][recovery(p)[0]]);
  return expOf(p) === "novice" ? Math.min(n, 3) : n;
}
function explain(p, b) {
  const out = [], [rec, rw] = recovery(p), add = (t, d, src = "product") => out.push({ t, d, src });
  const names2 = (a) => a.map((x) => LIMIT_RU[x]).join(", "), items2 = b.sessions.flatMap((s) => s.items);
  add("Восстановление", ["Слабое", "Среднее", "Хорошее"][rec] + (rw.length ? (rec === 2 ? ". Учёл: " : ": ") + rw.join(", ") : ": сон, стресс и работа не мешают") + "." + (rec === 0 ? " Поэтому частоту и объём снизил." : rec === 1 ? " Объём взял умеренный." : ""), "pelland");
  if (PROGRAM[b.program].sex !== "any") add("Мужская или женская версия", "Отличаются акценты: какие мышцы получают больше подходов. Правила роста одинаковые: относительно старта мышцы растут похоже.", "sexes");
  if (p.layoff !== "none" && p.experience !== "novice") add("Перерыв", "После перерыва начинаем легче. Прежний уровень обычно возвращается быстрее, чем набирался.");
  if (p.limitations.length) add("Суставы", `Убрал движения, которые нагружают ${names2(p.limitations)}.`, "mcr_books");
  if (p.health_flags.length) {
    add("Здоровье", "Запас не меньше 3 повторов, без тяжёлых низких повторов и задержки дыхания. Рекомендации врача важнее программы.");
    for (const f of p.health_flags) {
      const h = LABELS.healthPlan[f];
      if (h) add(cap(LABELS.health[f]), h.text, h.src);
    }
  }
  add("Цель", LABELS.goalPlan[p.goal], p.goal === "strength" ? "loading" : "product");
  if (p.goal === "cut" && bmi(p) < 18.5) add("Вес тела", "По росту и весу у тебя уже меньше нормы, худеть дальше не советую. Обсуди это с врачом. Тренировки можно оставить, а цель лучше поменять.");
  else if (bmi(p) >= 30) add("Вес тела", "Ставлю вперёд упражнения с опорой и в тренажёрах" + (bmi(p) >= 32 ? ", прыжков нет." : "."));
  if (p.sport_kind && p.sport_days) add("Другой спорт", p.sport_days >= 2 || p.sport_kind === "light" ? {
    legs: "Ноги уже работают в твоём спорте, поэтому подходов на них меньше.",
    upper: "Спина и плечи уже работают в твоём спорте, поэтому подходов на них меньше.",
    fight: "Единоборства нагружают всё тело, поэтому общий объём ниже.",
    light: "Лёгкая активность почти не мешает силовым, объём снижать не нужно."
  }[p.sport_kind] : "Один день в неделю: почти не влияет на план.");
  if (p.priorities.length) add("Акцент", "Добавил работу: " + p.priorities.map((x) => PRIORITY[x].name.toLowerCase()).join(", ") + ".", "pelland");
  const act = active(p), ids = Object.keys(act);
  if (ids.length) {
    const two = ids.filter((g) => items2.some((i) => i.goal2 === g));
    add("Твои цели", "Закрепил в плане: " + ids.map((g) => text(g, act[g])).join(", ") + "." + (heavy(p).length ? " Повторы сделал ниже, отдых длиннее: максимум растёт от тяжёлых подходов." : "") + (two.length ? " Второй день практики в неделю: " + two.map((g) => LIFTS[g].toLowerCase()).join(", ") + "." : ""), "loading");
  }
  for (const [g, t] of Object.entries(p.targets ?? {})) if (!t.done && !(g in act)) add(LIFTS[g], `Цель пока на паузе: ${blocked(g, p, t)}.`);
  if (b.cut) add("Время", `Сократил второстепенное, чтобы уложиться в ${p.session_min} минут.`, "pelland");
  if (!items2.some((i) => i.w || i.tm) && items2.some((i) => weighted(EX[i.ex]))) add("Рабочие веса", "В анкете их нет, поэтому я ничего не придумываю. Подберём на первой тренировке по твоим подходам.");
  else if (Object.keys(p.known).length) add("Рабочие веса", "Посчитал от результатов из твоей анкеты. Остальные подберём в зале.");
  const own2 = owned(p);
  if (!["pullup_bar", "cable", "bands", "low_bar", "dumbbells", "kettlebell", "barbell", "row_machine", "trx", "smith"].some((x) => own2.has(x))) add("Слабое место", "Без турника или резинки спину нагрузить трудно. Одна резинка сильно улучшит эту программу.");
  if (p.db_max && p.db_max < 0.2 * p.weight_kg && !own2.has("barbell")) add("Лёгкие гантели", "Беру упражнения на одну ногу и прибавляю повторы: так мышцы растут и с небольшим весом.", "plotkin");
  if (p.age < 18) add("Возраст", "Работаем на 8 и больше повторов, без максимальных весов" + (p.age < 16 ? " и без штанги на спине." : "."), "mcr_books");
  return out;
}
var rejected = (p) => PROGRAMS.map((x) => ({ id: x.id, reason: eligible(x, p) })).filter((x) => x.reason);

// src/expert.ts
var expert_exports = {};
__export(expert_exports, {
  answer: () => answer,
  find: () => find,
  fromComment: () => fromComment,
  topics: () => topics
});
var LIM = LABELS.limits;
var names = (p) => p.limitations.map((x) => LIM[x]).join(", ");
var items = (st) => st?.sessions.flatMap((s) => s.items) ?? [];
var days = (n) => `${n} ${n === 1 ? "день" : n < 5 ? "дня" : "дней"}`;
function span(st, main) {
  const v = items(st).filter((i) => i.main === main && weighted(EX[i.ex]) && i.mode !== "time");
  return v.length ? [Math.min(...v.map((i) => i.lo)), Math.max(...v.map((i) => i.hi))] : null;
}
var recovery2 = (p) => {
  const [r, why] = recovery(p);
  return `По анкете восстановление ${["слабое", "среднее", "хорошее"][r]}${why.length ? (r === 2 ? ". Учёл: " : ": ") + why.join(", ") : ""}.`;
};
var freq = (p, st) => `При твоём опыте и восстановлении разумный предел: ${pickDays(p)} в неделю.${st ? ` Сейчас в программе ${st.n}.` : ""}`;
var joint = (k) => (p) => p.limitations.includes(k) ? "Это место отмечено в анкете, поэтому рискованные движения уже убраны из плана." : "";
var sex = (s) => (p, st) => {
  if (p.sex !== s) return "";
  const pr = st && PROGRAM[st.program];
  return pr ? `Сейчас у тебя «${pr.name}»${pr.sex === s ? `, это ${s === "f" ? "женская" : "мужская"} версия.` : ", она универсальная. Другие версии есть в каталоге."}` : "В каталоге есть версии именно для тебя.";
};
var age = (p) => {
  const a = p.age;
  return a < 18 ? `Тебе ${a}: держим 8 и больше повторов и не проверяем максимум.` : a >= 60 ? `Тебе ${a}: в плане больше повторов, длиннее отдых и упражнения на равновесие, если они есть в программе.` : a >= 55 ? `Тебе ${a}: повторы не ниже 8, рывков и прыжков нет.` : "";
};
var pull = (p) => {
  const n = p.max_pullups;
  return n == null ? "" : `По анкете у тебя ${n}. ` + (n < 5 ? "До пяти чистых: программа «Турник с нуля»." : n < 12 ? "Можно работать подходами по половине от максимума и добирать повторы." : "Пора добавлять вес или сложные варианты.");
};
var ME = {
  start: freq,
  freq,
  sleep: recovery2,
  stress: recovery2,
  time: (p, st) => `В анкете: ${p.session_min} минут на тренировку.${st ? " Второстепенные упражнения стоят в конце: не успеваешь, пропускай их первыми." : ""}`,
  break: (_, st) => st ? "Если пропустишь больше недели, веса я снижу автоматически. Сообщать об этом не нужно." : "",
  warmup: (_, st) => {
    const it = items(st).find((i) => i.main && i.w && i.w >= 30);
    if (!it) return "";
    const r = (k) => num(down(it, it.w * k));
    return `Пример на твоих весах, ${EX[it.ex].name.toLowerCase()}: ${r(0.5)} кг на 8, ${r(0.7)} кг на 4, ${r(0.85)} кг на 2, затем рабочие ${r(1)} кг.`;
  },
  choose: (_, st) => st ? `Сейчас у тебя «${PROGRAM[st.program].name}». Почему она: раздел «Программа».` : "",
  weight: (_, st) => st ? "После отчёта я сам считаю следующий вес. От тебя нужны честные повторы и запас." : "",
  plateau: (_, st) => {
    const bad = items(st).filter((i) => i.stall >= 2).map((i) => EX[i.ex].name.toLowerCase());
    return bad.length ? `Сейчас на месте стоят: ${bad.slice(0, 3).join(", ")}. Приложение уже считает недоборы и само сбросит вес или заменит движение.` : "";
  },
  failure: (p, st) => {
    if (gentle(p)) return "При твоём возрасте или здоровье до отказа не работай, оставляй не меньше 3 повторов.";
    const r = items(st).map((i) => i.rir);
    return r.length ? `В твоём плане запас ${Math.min(...r)} повт.` : p.experience === "novice" ? "Новичку лучше оставлять 2–3 повтора: так легче держать технику." : "";
  },
  sets: (_, st) => {
    if (!st) return "";
    const top = Object.entries(volume(st.sessions, st.n)).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return `В твоей программе больше всего получают: ${top.map(([m, x]) => `${LABELS.muscles[m].toLowerCase()} ${num(x)}`).join(", ")} подходов в неделю.`;
  },
  reps: (p, st) => {
    const a = span(st, true), b = span(st, false);
    return a ? `В твоём плане ${a[0]}–${a[1]} повторов в главных движениях${b ? ` и ${b[0]}–${b[1]} в остальных.` : "."}` : `Твоя цель: ${LABELS.goals[p.goal]}. ${LABELS.goalPlan[p.goal]}`;
  },
  rest: (_, st) => {
    const a = items(st).filter((i) => i.main).map((i) => i.rest), b = items(st).filter((i) => !i.main).map((i) => i.rest);
    return a.length ? `В твоём плане до ${Math.max(...a)} секунд в главных движениях${b.length ? ` и от ${Math.min(...b)} в мелких.` : "."}` : "";
  },
  max: (p) => {
    const act = Object.entries(active(p));
    return act.length ? `Твои цели: ${act.map(([g, t]) => text(g, t)).join(", ")}.` : "Цель в конкретном упражнении можно поставить в разделе «Мои цели».";
  },
  deload: (_, st) => !st ? "" : st.deload ? "Сейчас идёт разгрузочная неделя." : "Я слежу за отчётами и предложу разгрузку, если она понадобится.",
  sore: (_, st) => st ? "Отметь болезненные мышцы перед тренировкой, и я уменьшу на них нагрузку." : "",
  cardio: (p) => p.sport_days ? `По анкете другой спорт занимает ${days(p.sport_days)} в неделю. Это учтено в объёме.` : "",
  stretch: (p) => p.limitations.length ? `Не растягивай через боль: ${names(p)}.` : p.job_load === 1 ? "Ты много сидишь: пара минут на бёдра и грудь в день отдыха будет кстати." : "",
  pain: (p) => p.limitations.length ? `Из-за твоих ответов уже убраны движения, которые нагружают ${names(p)}.` : "В анкете нет больных мест. Если что-то появилось, измени ответ: я уберу лишние движения.",
  back: joint("lower_back"),
  knee: joint("knee"),
  shoulder: joint("shoulder"),
  belt: (p) => p.health_flags.some((x) => ["pressure", "heart", "chest_pain", "hernia"].includes(x)) ? "С твоим здоровьем пояс и задержку дыхания сначала обсуди с врачом." : p.experience === "novice" ? "Тебе пока не нужен." : p.equipment.includes("barbell") ? "" : "Без штанги пояс не нужен.",
  women: sex("f"),
  men: sex("m"),
  age,
  teen: (p) => p.age < 18 ? age(p) : "",
  cycle: (p, st) => p.sex === "f" && st ? "Мини-опрос перед тренировкой учитывает твоё самочувствие в этот день." : "",
  glutes: (p) => p.priorities.includes("glutes") ? "Акцент на ягодицы уже отмечен в анкете." : "Отметь ягодицы в анкете как важные, и я добавлю на них работу.",
  fatloss: (p) => p.goal === "cut" ? "Цель «похудеть» учтена: объём умеренный, потому что в дефиците восстановление хуже." : "",
  home: (p) => {
    const own2 = owned(p);
    if ([...own2].some((x) => LOADS.has(x))) return "";
    return "У тебя нет отягощений, поэтому план построен на усложнении упражнений." + (["pullup_bar", "bands", "trx"].some((x) => own2.has(x)) ? "" : " Первая полезная покупка: резинка или турник, без них трудно нагрузить спину.");
  },
  street: pull,
  pullups: pull,
  machines: (_, st) => {
    const n = items(st).map((i) => EX[i.ex].load), c = (...x) => n.filter((l) => x.includes(l)).length;
    return n.length ? `В твоём плане упражнений: на тренажёрах и блоках ${c("machine")}, со свободным весом ${c("barbell", "pair", "single")}, без веса ${c("body", "time", "band")}.` : "";
  },
  pushups: (p) => {
    const n = p.max_pushups;
    return n == null ? "" : `По анкете у тебя ${n}. ` + (n < 6 ? "Начни с опоры повыше: стол, потом скамья, потом пол." : n < 25 ? "Чередуй обычные отжимания с более трудным вариантом." : "Обычные отжимания уже лёгкие: поднимай ноги, добавляй резинку или рюкзак.");
  },
  technique: (_, st) => {
    const i = items(st).find((i2) => i2.main);
    return i ? `Начни с первого движения твоей программы: ${EX[i.ex].name.toLowerCase()}.` : "";
  },
  partner: (p) => !p.equipment.includes("barbell") ? "Штанги у тебя нет, поэтому страховка почти не нужна." : p.equipment.includes("rack") ? "Стойки у тебя отмечены: ставь упоры на каждый присед." : "Стоек в анкете нет, поэтому тяжёлый присед и жим лёжа без помощника не делай."
};
var view2 = (t, p, st) => ({ id: t.id, group: t.group, q: t.q, text: t.text.split("\n"), me: p ? ME[t.id]?.(p, st) ?? "" : "", src: [...t.src], keys: [...t.keys] });
var topics = (p = null, st = null) => TOPICS.map((t) => view2(t, p, st));
var FOOD = ["питан", "еда", "еду", "еды", "белок", "белк", "калори", "диет", "протеин", "креатин", "добавк", "витамин"];
var DANGER = ["боль в груди", "болит в груди", "болит грудь", "болит сердце", "потерял сознание", "обморок", "не могу дышать"];
var cache = {};
var W = "[\\p{L}\\p{N}_]";
var rx = (s) => cache[s] ??= new RegExp(s.replace(/\\b/g, `(?:(?<=${W})(?!${W})|(?<!${W})(?=${W}))`).replace(/\\w/g, W), "u");
var OFF = "абонемент|как\\w* зал|зал\\w* выбрат|подписк|\\bцен[аыуе]\\b|ценник|почём|почем\\b|\\bденьг|\\bденег|сколько\\s+(?:\\S+\\s+)?стоит|\\bкуп(?:и|л)|покупа|скидк|аккаунт|ближайш|адрес|открыва|закрыва|(?:врем|час|график)\\S*\\s+работ|алкогол|\\bпив[оа]\\b|стероид";
var WEAK = "^(?:врем|минут|мало$|дней$|раз$|один$|одному$|перв|правильн|выбрат|вернут|возраст|программ|увелич|начина|\\d+$)";
var TRAIN = "\\bтрен|\\bзал|подход|повтор|упражн|\\bжим|\\bжать|присед|\\bтяг|станов|штанг|гантел|\\bвес[аеоу]?\\b|мышц|программ|занима|качать";
var LIFT = "\\bвес|\\bжим|присед|\\bтяг|станов|прогресс|результат|\\bсила\\b|подтяг|отжим";
function find(text2) {
  const low = text2.toLowerCase();
  if (rx(OFF).test(low)) return null;
  const stall = rx(LIFT).test(low) && rx("\\bстоит\\b(?!\\s+ли\\b)|не раст[её]т").test(low);
  const words = (low.replaceAll("во время", " ").match(/[а-яёa-z0-9]+/g) ?? []).filter((w) => !["больше", "большой", "большие", "меньше"].includes(w));
  let best = null, score2 = 0;
  for (const t of TOPICS) {
    const hit = [...new Set(words.filter((w) => t.keys.some((k) => w === k || k.length >= 4 && w.startsWith(k))))], weak = (w) => rx(WEAK).test(w);
    let s = hit.reduce((n, w) => n + (weak(w) ? 1 : w.length > 3 || w === "сон" || w === "бег" ? 2 : 1), 0);
    if (s === 1 && hit.some(weak) && rx(TRAIN).test(low)) s = 1.5;
    if (t.id === "plateau" && stall) s += 2;
    if (t.id === "age" && rx("\\bпосле\\s+[4-7]\\d\\b|\\b[5-7]\\d\\s+(?:лет|год)").test(low)) s += 2;
    if ((t.id === "pain" || t.id === "sore") && s) s -= 0.5;
    if (["back", "knee", "shoulder"].includes(t.id) && s && rx("\\bбол(и|е|ь\\b)|ноет|хруст").test(low)) s += 5;
    if (s > score2) {
      best = t;
      score2 = s;
    }
  }
  return score2 >= 1.5 ? best : null;
}
function answer(text2, p = null, st = null) {
  const low = text2.toLowerCase();
  if (DANGER.some((x) => low.includes(x))) return { id: null, text: "Это похоже на опасный симптом. Прекрати нагрузку и вызови скорую помощь: 103 или 112. Тренироваться можно только после разрешения врача." };
  const t = find(text2);
  if (!(t && (low.includes("похуд") || low.includes("жир"))) && low.split(/\s+/).some((w) => FOOD.some((x) => w.startsWith(x)))) return { id: null, text: "Питание я пока не веду, только тренировки. Спроси про программу, технику, боль, прогресс или восстановление." };
  if (!t) return { id: null, text: "На этот вопрос у меня нет проверенного ответа. Попробуй сказать иначе: например, «болит колено», «сколько подходов» или «как подтянуться»." };
  const v = view2(t, p, st);
  return { id: t.id, text: `${t.q}

${v.text.join("\n")}${v.me ? `

Для тебя: ${v.me}` : ""}` };
}
var CAUTION = [
  ["lower_back", "поясницу", ["поясниц", "спин"]],
  ["knee", "колени", ["колен"]],
  ["shoulder", "плечи", ["плеч"]],
  ["elbow", "локти", ["локо", "локт"]],
  ["wrist", "запястья", ["запяст", "кист"]],
  ["neck", "шею", ["шея", "шею", "шее", "шеи"]],
  ["hip", "тазобедренные суставы", ["тазобедр"]]
];
function fromComment(text2, p) {
  const low = text2.toLowerCase().replaceAll("ё", "е"), found = /* @__PURE__ */ new Map();
  if (DANGER.some((x) => low.includes(x))) return [{ t: "Это важно", d: "Ты написал об опасном симптоме. Не тренируйся до осмотра врача. Если плохо сейчас, звони 103 или 112.", src: "aha" }];
  for (const part of low.split(/[.,;!?\n]| но | а /)) {
    if (!rx("\\bбол(?:ит|ят|ел|ела|ело|ели|ь)\\b|ноет|хруст|стреля|тянет").test(part) || rx("\\bне (?:бол|но|хруст)|без боли|прошл").test(part)) continue;
    const words = part.match(/[а-я]+/g) ?? [];
    for (const [k, ru, roots] of CAUTION) if (!p.limitations.includes(k) && words.some((w) => roots.some((r) => w.startsWith(r)))) found.set(k, ru);
  }
  return [...found.values()].map((ru) => ({ t: "Заметил в комментарии", d: `Похоже, беспокоит: ${ru}. Если это сустав, а не усталость мышц, отметь это в анкете, и я сразу уберу лишнюю нагрузку.`, src: "product" }));
}

// src/training.ts
var training_exports = {};
__export(training_exports, {
  adherence: () => adherence,
  after: () => after,
  afterBreak: () => afterBreak,
  carry: () => carry,
  checkPre: () => checkPre,
  finish: () => finish,
  forGoals: () => forGoals,
  newState: () => newState,
  readiness: () => readiness,
  recheck: () => recheck,
  refit: () => refit,
  setsFor: () => setsFor,
  swap: () => swap,
  swapOptions: () => swapOptions,
  todayPlan: () => todayPlan,
  unsafe: () => unsafe,
  upcoming: () => upcoming,
  weekOf: () => weekOf
});
var { down: down2, seed: seed2, minutes: minutes2, candidates: candidates2, RAMP: RAMP2 } = engine_exports;
var WAVE = [[[0.65, 5], [0.75, 5], [0.85, 5]], [[0.7, 3], [0.8, 3], [0.9, 3]], [[0.75, 5], [0.85, 3], [0.95, 1]], [[0.4, 5], [0.5, 5], [0.6, 5]]];
var ADDABLE = /* @__PURE__ */ new Set(["pullup", "dips"]);
var SORE = LABELS.sore;
var rnd = (w, step) => Math.max(step, round(int(w / step + 1e-6) * step, 2));
var all = (st) => st.sessions.flatMap((s) => s.items);
var last = (a) => a[a.length - 1];
function newState(built, p, today, history = []) {
  return {
    program: built.program,
    n: built.n,
    sessions: clone(built.sessions),
    pos: 0,
    done: 0,
    days: spreadDays(p.days, built.n, weekday(today)),
    start: today,
    not_before: null,
    last: null,
    deload: 0,
    bad: 0,
    since_deload: 0,
    history: [...history],
    proposal: null,
    banned: [],
    attempt: null
  };
}
var weekDone = (st) => st.done - (st.n_from ?? 0);
var weekOf = (st) => (st.weeks_before ?? 0) + Math.floor(weekDone(st) / st.n) + 1;
function minGap(st) {
  const d = st.days;
  return st.n <= 3 ? Math.min(2, ...d.map((x, i) => mod(d[(i + 1) % d.length] - x, 7) || 7)) : 1;
}
function upcoming(st, today, count = 8) {
  const out = [];
  let d = today, pos = st.pos, prev = st.last, first = true;
  if (prev && prev >= d) d = addDays(prev, 1);
  for (let i = 0; i < 120; i++, d = addDays(d, 1)) {
    const ok = first && st.not_before ? d >= st.not_before : st.days.includes(weekday(d));
    if (!ok || prev && diffDays(d, prev) < minGap(st)) continue;
    out.push({ date: d, pos, name: st.sessions[pos % st.sessions.length].name });
    pos++;
    prev = d;
    first = false;
    if (out.length >= count) break;
  }
  return out;
}
var PRE_RANGES = { sleep_h: [0, 14], meals: [0, 8], last_meal_h: [0, 24], stress: [1, 5], energy: [1, 5], pain: [0, 10] };
function checkPre(c) {
  const out = {}, err = {}, no = "Нужен ответ";
  for (const [k, [lo, hi]] of Object.entries(PRE_RANGES)) {
    const v = c[k];
    if (isNum(v) && v >= lo && v <= hi) out[k] = v;
    else err[k] = no;
  }
  if (["none", "light", "medium", "hard"].includes(c.activity)) out.activity = c.activity;
  else err.activity = no;
  const s = c.sore;
  if (Array.isArray(s) && s.length && s.every((x) => typeof x === "string" && (x in SORE || x === "none"))) out.sore = s.filter((x) => x !== "none");
  else err.sore = no;
  if (["none", "ill", "heart"].includes(c.alarm)) out.alarm = c.alarm;
  else err.alarm = no;
  out.time = Number.isInteger(c.time) && c.time >= 15 && c.time <= 150 ? c.time : null;
  out.food_kind = c.food_kind === "full" || c.food_kind === "snack" ? c.food_kind : null;
  out.food = cut(c.food, 300);
  return { pre: out, errors: err };
}
function readiness(c, p, past) {
  if (c.alarm === "heart") return { score: 0, mode: "stop", reasons: ["тревожные симптомы"], text: "Боль в груди, обморок или необычная одышка: сегодня не тренируйся и обратись к врачу. Если симптомы есть прямо сейчас, вызывай скорую." };
  if (c.alarm === "ill") return { score: 0, mode: "postpone", days: 3, reasons: ["болезнь"], text: "Болеешь: тренировку переносим. Когда выздоровеешь, начнём чуть легче." };
  if (c.pain >= 7) return { score: 0, mode: "postpone", days: 2, reasons: ["сильная боль"], text: "С такой болью не тренируемся. Если за пару дней не станет легче, покажись врачу." };
  const ten = past.slice(-10), usual = past.length >= 5 ? sum(ten.map((x) => x.sleep_h)) / ten.length : p.sleep_h;
  const need2 = Math.min(8, Math.max(6.5, usual)), lack = Math.max(0, need2 - c.sleep_h), reasons = [];
  let s = 100;
  s -= Math.min(34, lack * 10 + (c.sleep_h < 5 ? 8 : 0));
  if (lack >= 1) reasons.push(`сон ${kg(c.sleep_h)} ч вместо обычных ${kg(round(need2, 1))}`);
  if (c.meals === 0) {
    s -= 16;
    reasons.push("сегодня без еды");
  } else if (c.food_kind === "snack") {
    s -= 6;
    reasons.push("сегодня только перекусы");
  }
  if (c.meals && c.last_meal_h >= 5) {
    s -= 10;
    reasons.push("давно без еды");
  } else if (c.meals && c.last_meal_h < 1) {
    s -= 4;
    reasons.push("еда меньше часа назад");
  }
  const a = { none: 0, light: 0, medium: 9, hard: 20 }[c.activity];
  s -= a;
  if (a) reasons.push("другая нагрузка за сутки");
  s -= [0, 0, 3, 9, 15][int(c.stress) - 1];
  if (c.stress >= 4) reasons.push("высокий стресс");
  s -= [24, 14, 5, 0, 0][int(c.energy) - 1];
  if (c.energy <= 2) reasons.push("мало сил");
  s -= Math.min(9, 3 * c.sore.length);
  if (c.pain >= 4) {
    s -= 10;
    reasons.push("есть боль");
  }
  s = Math.max(0, round(s));
  if (p.health_flags.includes("diabetes") && (c.meals === 0 || c.last_meal_h >= 5) && s >= 42) return { score: Math.min(s, 71), mode: "easy", reasons, text: "При диабете натощак не начинай: проверь сахар и поешь, как советовал врач. Нагрузку на сегодня облегчил." };
  if (s >= 72) return { score: s, mode: "full", reasons, text: "Сил достаточно, веса и подходы без изменений." };
  if (s >= 42) return { score: s, mode: "easy", reasons, text: "Облегчаю: на подход меньше, веса ниже на 5%. Прогресс из-за этого дня не откатится." };
  return { score: s, mode: "postpone", days: 1, reasons, text: "Сегодня польза будет от сна и еды. Советую перенести на завтра, очередь тренировок сохранится." };
}
function warmup(w, e, step) {
  if (!w || !["barbell", "machine", "pair", "single"].includes(e.load)) return [];
  const bb = e.load === "barbell", bar = bb ? 20 : 0;
  if (bar && w <= bar) return [];
  const out = bar ? [{ w: bar, r: 8 }] : [];
  for (const [k, r] of bb ? [[0.55, 5], [0.75, 3], [0.9, 1]] : [[0.5, 6], [0.75, 3]]) {
    const x = Math.max(bar, rnd(w * k, step));
    if (x < w && (!out.length || x > last(out).w)) out.push({ w: x, r });
  }
  return out;
}
function setsFor(it, light = false) {
  if (it.mode === "wave" && it.tm) {
    const wave2 = light ? 3 : it.wave;
    return WAVE[wave2].map(([k, r], i) => ({ w: down2(it, it.tm * k), r, top: i === 2 && wave2 !== 3 }));
  }
  return Array.from({ length: it.sets }, () => ({ w: it.w, r: it.target }));
}
function todayPlan(st, p, pre = null, ready = null) {
  const si = st.pos % st.sessions.length, ses = clone(st.sessions[si]), mode = ready?.mode ?? "full", notes = [];
  let items2 = ses.items;
  if (mode === "easy" && items2.some((i) => !i.opt)) items2 = items2.filter((i) => !i.opt);
  const busy = new Set((pre?.sore ?? []).flatMap((x) => SORE[x].muscles));
  if (pre?.activity === "hard") SORE.legs.muscles.forEach((m) => busy.add(m));
  const limit = pre?.time;
  if (limit && limit < minutes2(items2)) {
    const before = items2.length;
    fitTime(items2, limit);
    notes.push(`На ${limit} минут оставил главное: ${items2.length} из ${before} упражнений.`);
  }
  const out = [];
  for (const it of items2) {
    const e = EX[it.ex], tired = e.main.some((m) => busy.has(m)), fresh = weighted(e) && !it.w && !it.tm;
    let sets = setsFor(it, !!st.deload), why = [], rir = st.deload ? 4 : it.rir + (mode === "easy" ? 1 : 0), warm = null;
    if (st.deload && it.mode !== "wave") {
      sets = sets.slice(0, Math.max(1, Math.floor((sets.length + 1) / 2)));
      why.push("разгрузка");
      for (const s of sets) if (s.w) s.w = down2(it, s.w * 0.9);
    } else if (mode === "easy") {
      if (sets.length > 1 && it.mode !== "wave") sets.pop();
      for (const s of sets) {
        if (s.w) s.w = down2(it, s.w * 0.95);
        else if (!weighted(e)) s.r = Math.max(1, round(s.r * 0.85));
      }
      why.push("облегчено");
    }
    if (tired && sets.length > 1 && mode !== "easy" && !st.deload) {
      sets.pop();
      why.push("мышцы ещё не восстановились");
    }
    if (fresh && !isTime(e)) for (const s of sets) s.r = Math.max(5, s.r);
    const w = last(sets).w, target = p.targets?.[it.ex];
    if (st.attempt === it.ex && it.goal && target) {
      if (mode === "full" && !st.deload && !tired) {
        [sets, warm] = attempt(it, target);
        why = ["проверка цели"];
        rir = 0;
      } else notes.push("Проверку цели перенёс: сегодня тело к максимуму не готово.");
    }
    const test = warm !== null;
    out.push({
      ...card(e),
      key: it.key,
      slot: it.slot,
      time: isTime(e),
      goal: it.goal || it.goal2 || null,
      attempt: test,
      main: it.main,
      mode: it.mode,
      lo: it.lo,
      hi: it.hi,
      rir,
      rest: it.rest,
      sets,
      warm: warm ?? (it.main ? warmup(w, e, it.step) : []),
      calibrate: fresh && !test,
      add: ADDABLE.has(it.ex) && !!it.w && !test,
      step: it.step,
      why
    });
  }
  out.sort((a, b) => Number(b.attempt) - Number(a.attempt));
  return { name: ses.name, session: si, items: out, minutes: minutes2(items2), notes, deload: !!st.deload, week: weekOf(st) };
}
function after(it0, log, p, mode, deload) {
  const it = clone(it0), e = EX[it.ex], unit = isTime(e) ? "сек" : "повт.", sets = log.sets ?? [], rir = log.rir ?? null, name = e.name;
  const res = (act, text2, src = "product") => [it, { key: it.key, ex: it.ex, name, act, text: text2, src, w: it.w, target: it.target, tm: it.tm }];
  if (!sets.length) return res("skip", "Пропущено. В следующий раз всё без изменений.");
  it.n += 1;
  let pr = false;
  const est = weighted(e) && !isTime(e) ? best1(log, sets) : null;
  if (est) {
    it.e1 = round(est, 1);
    pr = it.best != null && it.e1 > it.best + 0.2;
    it.best = Math.max(it.best || 0, it.e1);
  }
  if ((log.pain ?? 0) >= 4) {
    it.pains += 1;
    return res("pain", "Была боль. " + (it.pains >= 2 ? "Второй раз подряд, поэтому меняю упражнение." : "Вес не повышаю. Если повторится, заменю упражнение."), "mcr_books");
  }
  it.pains = 0;
  if (deload) return res("keep", "Разгрузка: рабочий вес сохраняется, вернёмся к нему на следующей неделе.", "bell");
  if (log.form === false) return res("keep", "Сначала чистая техника. Нагрузку повторяем.", "mcr_books");
  const low = Math.min(...sets.map((s) => s.r)), used = sets.filter((s) => s.w).map((s) => s.w);
  if (weighted(e) && !it.w && !it.tm) {
    if (isTime(e) && used.length) {
      it.w = Math.max(...used);
      return res("found", `Рабочий вес найден: ${kg(it.w)} кг на ${it.target} сек.`);
    }
    if (!used.length || !it.e1) return res("keep", "Запиши вес, с которым работал. Без него следующий не посчитать.");
    seed2(it, it.e1);
    if (it.mode === "wave") return res("found", `Тренировочный максимум ${kg(it.tm)} кг. От него считаю волну.`, "wendler");
    if (it.mode === "cycle") return res("found", `Рабочий вес около ${kg(it.base)} кг. Начинаем цикл с ${kg(it.w)} кг и разгоняемся.`, "mcr_books");
    return res("found", `Рабочий вес найден: ${kg(it.w)} кг на ${it.target}.`);
  }
  if (mode === "easy") return res("keep", "День был облегчённый, план не меняю.");
  if (it.mode === "wave") return wave(it, sets, res);
  const top = used.length ? Math.max(...used) : it.w;
  if (weighted(e) && it.w && Math.abs(top - it.w) >= it.step * 0.9) {
    it.w = top;
    it.target = Math.max(it.lo, Math.min(it.hi, low));
    it.ramp = null;
  }
  if (low >= it.target && sets.length < Math.min(it.sets, 2)) return res("keep", "Сделаны не все подходы. Нагрузка та же.");
  if (low < it.target) {
    it.stall += 1;
    if (it.stall === 1) return res("keep", "Немного не хватило. Один раз не считается, повторяем.", "mcr_books");
    if (it.stall === 2) {
      it.rest = Math.min(300, it.rest + 30);
      return res("rest", `Второй недобор. Вес тот же, отдых между подходами теперь ${it.rest} сек.`, "singer");
    }
    it.stall = 0;
    if (it.w) {
      it.base = it.w;
      it.w = down2(it, it.w * 0.9);
      it.ramp = it.mode === "cycle" ? 1 : null;
      return res("back", `Три недобора подряд. Шаг назад до ${kg(it.w)} кг и новый разбег.`, "mcr_books");
    }
    if (EX[e.easier] && !it.goal && it.target <= it.lo) return swapStep(it, e.easier, res, "down");
    it.target = Math.max(1, round(it.target * 0.8));
    return res("back", `Снижаю цель до ${it.target} ${unit} и набираем заново.`);
  }
  it.stall = 0;
  const note = pr ? " Новый личный рекорд." : "";
  if (rir === 0 && it.rir >= 1 && it.lo !== it.hi) return res("keep", `Сделано, но без запаса. Повторим ту же нагрузку и оставим ${it.rir} повт. в запасе.${note}`, "refalo");
  const easy = rir != null && rir >= it.rir + 2;
  const cap2 = e.load === "pair" || e.load === "single" ? p.db_max : null;
  if (isTime(e)) {
    if (it.target < it.hi) {
      it.target = Math.min(it.hi, it.target + 5);
      return res("up", `Дальше ${it.target} секунд.${note}`);
    }
    if (weighted(e) && !(cap2 && it.w + it.step > cap2)) {
      it.w = round(it.w + it.step, 2);
      it.target = it.lo;
      return res("up", `Дальше ${kg(it.w)} кг на ${it.lo} секунд.`);
    }
    return res("top", "Верхняя граница взята. Держим её и растём в основных движениях.");
  }
  if (it.mode === "reps") {
    if (it.target < it.hi) {
      it.target = Math.min(it.hi, Math.max(it.target + (easy ? 2 : 1), low));
      return res("up", `Цель на следующий раз: ${it.target} ${unit}${note}`, "plotkin");
    }
    if (ADDABLE.has(it.ex)) {
      it.w = round((it.w || 0) + 2.5, 2);
      it.target = it.lo;
      return res("up", `Верх диапазона взят. Добавь ${kg(it.w)} кг на пояс или в рюкзак и снова от ${it.lo} повт.`, "plotkin");
    }
    const up = it.goal ? void 0 : EX[e.harder];
    if (up && candidates2(up.slot, { ...p, max_pushups: Math.max(p.max_pushups || 0, 50), max_pullups: Math.max(p.max_pullups || 0, up.id === "pullup" ? 5 : 0) }).some((c) => c.id === up.id)) return swapStep(it, up.id, res, "up");
    if (it.hi < 30) {
      it.hi += 5;
      it.target += 1;
      return res("up", `Верх взят, расширяю диапазон до ${it.hi}. Цель ${it.target}.`, "plotkin");
    }
    return res("top", "Это упражнение для тебя уже лёгкое. Опускайся 4 секунды и делай паузу внизу.", "plotkin");
  }
  if (it.mode === "cycle" && it.ramp != null) {
    it.ramp += 1;
    if (it.ramp < RAMP2.length) {
      it.w = Math.max(it.w, down2(it, it.base * RAMP2[it.ramp]));
      return res("up", `Разгон идёт по плану: дальше ${kg(it.w)} кг.${note}`, "mcr_books");
    }
    it.ramp = null;
    it.w = Math.max(it.base, it.w);
    return res("up", `Разгон закончен. ${kg(it.w)} кг и дальше новые веса.${note}`, "mcr_books");
  }
  if (it.mode === "cycle" || it.mode === "linear") {
    let inc = it.step;
    if (LOWER_SLOTS.has(it.slot)) {
      if (it.mode === "cycle") inc = it.step <= 2 ? Math.max(it.step, rnd(2, it.step)) : it.step;
      else if (it.n <= 12 && expOf(p) === "novice" && it.lo !== 20) inc = Math.max(inc, it.w >= 40 ? 5 : 2.5);
    }
    it.w = round(it.w + inc, 2);
    return res("up", `Все повторы есть. Дальше ${kg(it.w)} кг, это +${kg(inc)}.${note}`, it.mode === "linear" ? "linear" : "mcr_books");
  }
  if (low < it.hi && !(easy && low >= it.hi - 2)) {
    it.target = Math.min(it.hi, Math.max(it.target + (easy ? 2 : 1), low));
    return res("up", `Вес тот же, цель ${it.target} повт.${note}`, "plotkin");
  }
  if (cap2 && it.w + it.step > cap2) {
    if (it.hi < 30) {
      it.hi = Math.min(30, it.hi + 5);
      it.target = low + 1;
      return res("up", `Тяжелее гантелей у тебя нет, поэтому растём повторами: цель ${it.target}.`, "plotkin");
    }
    return res("top", "Гантели стали лёгкими. Опускай 4 секунды или купи вес тяжелее.", "plotkin");
  }
  const nw = round(it.w + it.step, 2), exp = it.e1 ? it.e1 / nw * 30 - 30 - it.rir : it.lo;
  it.w = nw;
  it.target = int(Math.max(it.lo, Math.min(it.hi - 1, exp)));
  return res("up", `Верх диапазона взят. Теперь ${kg(nw)} кг на ${it.target} повт.${note}`, "mcr_books");
}
function swapStep(it, id, res, way) {
  const n = EX[id], old = EX[it.ex].name;
  Object.assign(it, { ex: id, lo: n.lo, hi: n.hi, target: way === "up" ? n.lo : round((n.lo + n.hi) / 2), stall: 0, w: null, n: 0 });
  return res("swap", `${old}: ${way === "up" ? "освоено. Следующая ступень: " : "пока тяжело. Ступень проще: "}${n.name.toLowerCase()}.`, "plotkin");
}
function wave(it, sets, res) {
  const was = it.wave, need2 = WAVE[was][2][1];
  if (was === 3) {
    it.wave = 0;
    return res("up", `Лёгкая неделя закрыта. Новая волна от ${kg(it.tm)} кг.`, "wendler");
  }
  if (last(sets).r < need2) it.stall += 1;
  it.wave += 1;
  if (was === 2) {
    const good = it.stall === 0;
    it.tm = good ? round(it.tm + Math.max(it.step, LOWER_SLOTS.has(it.slot) ? 5 : 2.5), 2) : down2(it, it.tm * 0.9);
    it.stall = 0;
    return res(good ? "up" : "back", (good ? `Волна закрыта. Тренировочный максимум растёт до ${kg(it.tm)} кг.` : `В волне были недоборы. Снижаю тренировочный максимум до ${kg(it.tm)} кг.`) + " Дальше лёгкая неделя.", "wendler");
  }
  const s = last(setsFor(it));
  return res("up", `Дальше верхний подход ${kg(s.w)} кг на ${s.r} и больше.`, "wendler");
}
function finish(st0, plan, logs, p, ready, today, readys) {
  const st = clone(st0), prog = PROGRAM[st.program], ses = st.sessions[plan.session], deload = !!st.deload;
  const mode = ready?.mode === "postpone" ? "easy" : ready?.mode ?? "full";
  const dec = [], planned = new Map(plan.items.map((i) => [i.key, i]));
  let tonnage = 0, doneSets = 0, planSets = 0;
  ses.items.forEach((it, idx) => {
    const pl = planned.get(it.key);
    if (!pl) return;
    const log = logs[it.key] ?? { sets: [] }, sets = log.sets ?? [], e = EX[it.ex];
    planSets += pl.sets.length;
    doneSets += sets.length;
    if (weighted(e) && !isTime(e)) tonnage += sum(sets.map((s) => (s.w || 0) * s.r)) * (e.load === "pair" ? 2 : 1);
    const target = p.targets?.[it.ex];
    if (pl.attempt && target) {
      dec.push(judge(st, it, target, log, today));
      return;
    }
    let [now, d] = after(pl.sets.length < it.sets ? { ...it, sets: pl.sets.length } : it, log, p, mode, deload);
    now.sets = it.sets;
    if (d.act === "pain" && now.pains >= 2) {
      const here = new Set(ses.items.map((i) => i.ex)), c = candidates2(now.slot, p, [...st.banned, now.ex]).find((x) => !here.has(x.id));
      st.banned = uniq([...st.banned, now.ex]).sort();
      if (c) {
        now = replaceItem(now, c, prog, p);
        d.text = `Боль второй раз подряд. Заменил на «${c.name}». Если боль останется, покажись врачу.`;
      }
    }
    ses.items[idx] = now;
    dec.push(d);
    for (const o of all(st)) if (o !== now && o.ex === now.ex && now.e1 && !o.w && !o.tm && weighted(EX[o.ex])) seed2(o, now.e1);
  });
  st.pos += 1;
  st.done += 1;
  st.last = today;
  st.not_before = null;
  st.since_deload += 1;
  const notes = [];
  const missed = dec.filter((d) => ["keep", "rest", "back"].includes(d.act) && d.text.includes("недобор") || d.text.includes("не хватило")).length;
  st.bad = missed >= Math.max(2, Math.max(1, ses.items.filter((i) => i.main).length) / 2) && !deload ? st.bad + 1 : 0;
  if (deload) {
    st.deload -= 1;
    if (st.deload === 0) {
      st.since_deload = 0;
      notes.push({ t: "Разгрузка закончена", d: "Возвращаемся к рабочим весам.", src: "bell" });
    }
  } else notes.push(...fatigue(st, prog, p, readys, today));
  if (weekDone(st) % st.n === 0 && !st.deload) notes.push(...weekly(st, prog, p, readys));
  if (weekOf(st) > prog.weeks && !st.proposal && st.done >= (st.snooze ?? 0)) st.proposal = nextBlock(st, p);
  const ups = dec.filter((d) => ["up", "found", "swap"].includes(d.act)).length;
  const head = !doneSets ? "Тренировка записана." : mode === "easy" || deload ? "Лёгкая тренировка сделана." : ups >= dec.length * 0.6 ? "Сильная тренировка: большинство упражнений идёт вверх." : ups ? "Хорошая работа, часть упражнений закрепляем." : "Сегодня закрепляем. Прогресс не обязан быть каждый раз.";
  return [st, { head, decisions: dec, notes, tonnage: round(tonnage), sets: doneSets, plan_sets: planSets, next: upcoming(st, today, 1)[0] ?? null, week: weekOf(st), prs: dec.filter((d) => d.text.includes("рекорд")).length }];
}
function fatigue(st, prog, p, readys, today) {
  const low = readys.length >= 3 && sum(readys.slice(-3)) / 3 < 58;
  if (st.bad >= 3 || st.bad >= 2 && low) {
    st.bad = 0;
    if (prog.kind === "mcrobert") {
      st.not_before = addDays(today, 7);
      for (const i of all(st)) if (i.w) {
        i.base = i.w;
        i.w = down2(i, i.w * 0.9);
        if (i.mode === "cycle") i.ramp = 1;
      }
      return [{ t: "Неделя отдыха", d: "Три слабые тренировки подряд говорят об усталости, а не о лени. Отдыхаем 7 дней, потом начинаем на 10% легче.", src: "mcr_books" }];
    }
    st.deload = st.n;
    return [{ t: "Разгрузочная неделя", d: "Результаты и самочувствие просели вместе. Следующая неделя: половина подходов и веса на 10% легче.", src: "bell" }];
  }
  const every = prog.deload_every && p.age >= 50 ? Math.max(4, prog.deload_every - 1) : prog.deload_every;
  if (every && st.since_deload >= every * st.n && weekDone(st) % st.n === 0) {
    st.deload = st.n;
    return [{ t: "Плановая разгрузка", d: `Позади ${every} нед. работы. Следующая неделя легче, чтобы усталость ушла.`, src: "bell" }];
  }
  return [];
}
function weekly(st, prog, p, readys) {
  if (prog.kind !== "modern" || prog.mode === "linear" || prog.mode === "wave" || weekOf(st) < 3) return [];
  const r = readys.slice(-st.n), avg = sum(r) / Math.max(1, r.length), items2 = st.sessions.flatMap((s) => s.items.map((i) => ({ s, i }))), stuck = items2.filter((x) => x.i.stall >= 2);
  if (avg < 62 && stuck.length) {
    const { i } = maxBy(stuck, (x) => [x.i.sets]);
    if (i.sets > 1) {
      i.sets -= 1;
      i.adj = (i.adj ?? 0) - 1;
      return [{ t: "Меньше объёма", d: `${EX[i.ex].name}: стоит на месте, а готовность низкая. Убираю один подход.`, src: "pelland" }];
    }
  }
  if (avg >= 78 && !stuck.length && weekOf(st) % 2 === 1 && !gentle(p)) {
    let prio = items2.filter((x2) => x2.i.prio);
    if (!prio.length) prio = items2.filter((x2) => x2.i.main);
    const x = minBy(prio.filter((x2) => x2.i.sets < 5 && minutes2(x2.s.items) + 3 <= p.session_min), (x2) => [x2.i.sets, minutes2(x2.s.items)]);
    if (x) {
      x.i.sets += 1;
      x.i.adj = (x.i.adj ?? 0) + 1;
      return [{ t: "Больше объёма", d: `Ты хорошо восстанавливаешься. ${EX[x.i.ex].name}: плюс один подход.`, src: "pelland" }];
    }
  }
  return [];
}
function nextBlock(st, p) {
  const opts = choose(p, [...st.history, st.program], st.banned), b = opts.find((o) => o.program !== st.program) ?? opts[0];
  if (!b) return null;
  const name = PROGRAM[b.program].name;
  return { type: "switch", program: b.program, name, text: `Блок «${PROGRAM[st.program].name}» пройден. Советую следующий: «${name}». Веса перенесу. Можно и остаться, пока растёшь.` };
}
function forGoals(st, p) {
  const opts = choose(p, [], st.banned), best = opts[0], mine = opts.find((o) => o.program === st.program);
  if (!best || best.program === st.program || mine && best.score - mine.score < 12) return null;
  const name = PROGRAM[best.program].name;
  return { type: "goal", program: best.program, name, text: `Цель я уже встроил в текущий план. Но к ней лучше ведёт «${name}». Веса и результаты сохраню.` };
}
var KEEP = ["w", "target", "stall", "e1", "best", "ramp", "base", "tm", "wave", "pains", "n"];
function inherit(it, old) {
  const e = EX[it.ex], grown = old.hi > it.hi && (old.mode === "reps" || !!old.cap) && (old.hi - it.hi) % 5 === 0;
  const same2 = old.lo === it.lo && (old.hi === it.hi || grown) && old.mode === it.mode && old.rir === it.rir;
  if (same2 && !(it.cap && old.w && old.w > it.cap)) {
    for (const k of KEEP) it[k] = old[k];
    it.hi = old.hi;
    if (old.stall >= 2) it.rest = Math.max(it.rest, old.rest);
    return;
  }
  it.best = old.best;
  it.n = old.n;
  it.pains = old.pains;
  if (weighted(e) && !isTime(e) && old.e1) seed2(it, old.e1);
  else if (old.mode === it.mode && (it.mode === "reps" || it.mode === "time")) {
    it.target = Math.max(it.lo, Math.min(it.hi, old.target));
    it.w = old.w;
  }
}
var unsafe = (st, p) => all(st).some((i) => !fits(EX[i.ex], p));
function refit(old, p, cause = "Анкета изменилась") {
  const prog = PROGRAM[old.program], st = clone(old), was = new Map(all(old).map((i) => [i.key, i])), extra = {};
  for (const [k, i] of was) if (i.adj) extra[k] = i.adj;
  const b = assemble(prog, p, old.banned, extra);
  if (b.sessions.some((s) => !s.items.length)) return [null, []];
  for (const s of b.sessions) s.items.forEach((i, x) => {
    let o = was.get(i.key);
    if (o && o.ex !== i.ex && !o.goal && !o.goal2 && !i.goal && !i.goal2 && fits(EX[o.ex], p) && !s.items.some((y) => y.ex === o.ex)) {
      const sets = i.sets;
      i = s.items[x] = { ...replaceItem(i, EX[o.ex], prog, p), sets };
    }
    if (o?.ex !== i.ex) o = [...was.values()].find((y) => y.ex === i.ex);
    if (o) inherit(i, o);
    if (i.key in extra) i.adj = extra[i.key];
  });
  st.sessions = b.sessions;
  const n = Math.min(b.n, p.days.length);
  if (n !== st.n) {
    st.weeks_before = weekOf(old) - 1;
    st.n_from = st.done;
    st.n = n;
    st.deload = Math.min(st.deload, n);
  }
  if (p.days.length !== old.days.length || old.days.some((d) => !p.days.includes(d)) || st.n !== old.n) st.days = spreadDays(p.days, st.n);
  if (!st.attempt || !(st.attempt in active(p))) st.attempt = null;
  if (st.proposal?.type === "refit") st.proposal = null;
  const why = eligible(prog, p);
  if (why) {
    const o = choose(p, [], st.banned).find((o2) => o2.program !== prog.id);
    if (o) {
      const name = PROGRAM[o.program].name;
      st.proposal = { type: "refit", program: o.program, name, text: `${cause}, и «${prog.name}» тебе больше не подходит: ${why}. Лишнее из плана я уже убрал, но лучше перейти на «${name}». Веса сохраню.` };
    }
  }
  return [st, changes(old, st)];
}
function changes(old, now) {
  const names2 = (x) => uniq(all(x).map((i) => EX[i.ex].name)), a = names2(old), b = names2(now), out = [];
  const gone = a.filter((x) => !b.includes(x)), came = b.filter((x) => !a.includes(x));
  if (gone.length) out.push("Убрал: " + gone.join(", ") + ".");
  if (came.length) out.push("Поставил: " + came.join(", ") + ".");
  if (old.n !== now.n) out.push(`Тренировок в неделю: ${now.n}, было ${old.n}.`);
  else if (old.days.join() !== now.days.join()) out.push("Дни: " + now.days.map((d) => LABELS.days[d]).join(", ") + ".");
  const sets = (x) => sum(all(x).map((i) => i.sets));
  if (sets(old) !== sets(now)) out.push(`Подходов за круг тренировок: ${sets(now)}, было ${sets(old)}.`);
  const was = new Map(old.sessions.flatMap((s, x) => s.items.map((i) => [`${x} ${i.ex}`, i])));
  const tuned = new Set(now.sessions.flatMap((s, x) => s.items.filter((i) => {
    const o = was.get(`${x} ${i.ex}`);
    return o && (i.lo !== o.lo || i.hi !== o.hi || i.rir !== o.rir || i.rest !== o.rest);
  }).map((i) => i.ex)));
  if (tuned.size) out.push(`Повторы, запас или отдых изменились в упражнениях: ${tuned.size}.`);
  return out;
}
function recheck(p, pres, today) {
  if (pres.length < 6 || p.live && diffDays(today, p.live.day) < 14) return [p, null];
  const avg = (k) => sum(pres.map((x) => x[k])) / pres.length;
  const live = { sleep_h: round(avg("sleep_h") * 2) / 2, stress: Math.max(1, Math.min(5, round(avg("stress")))), day: today }, q = { ...p, live };
  const b = recovery(q)[0];
  if (recovery(p)[0] === b && Math.abs(strain(q)[0] - strain(p)[0]) < 1) return [q, null];
  return [q, `По твоим опросам сон в среднем ${kg(live.sleep_h)} ч, стресс ${live.stress} из 5. Восстановление сейчас ${["слабое", "среднее", "хорошее"][b]}, поэтому нагрузку пересчитал.`];
}
function afterBreak(st0, today) {
  const d = st0.last ? diffDays(today, st0.last) : 0;
  if (d < 10) return [st0, null];
  const total = d < 21 ? 0.95 : d < 60 ? 0.87 : 0.75;
  const had = st0.eased_for === st0.last ? st0.eased_k ?? (d < 21 ? 0.95 : total) : 1;
  if (total >= had) return [st0, null];
  const st = clone(st0), k = total / had, planned = !!st.not_before && d <= 10;
  if (!planned) for (const i of all(st)) {
    if (i.w && !ADDABLE.has(i.ex)) {
      if (i.ramp == null) i.base = i.w;
      i.w = down2(i, i.w * k);
      i.stall = 0;
      if (i.mode === "cycle") i.ramp = d < 21 ? 1 : 0;
    } else if (i.mode === "reps" || i.mode === "time") i.target = Math.max(1, round(i.target * k));
    if (i.tm) {
      i.tm = down2(i, i.tm * k);
      i.wave = 0;
    }
  }
  st.eased_for = st.last;
  st.eased_k = planned ? 1 : total;
  return [st, planned ? null : `Перерыв ${d} дн. Начинаем на ${round((1 - total) * 100)}% легче, прежние веса вернутся за 2–3 недели.`];
}
function replaceItem(it, e, prog, p) {
  const n = makeItem(it.key, { slot: it.slot, sets: it.sets, lo: it.lo, hi: it.hi, main: it.main, opt: it.opt }, e, prog, p);
  if (it.prio) n.prio = it.prio;
  return n;
}
function swapOptions(st, session, key, p) {
  const items2 = st.sessions[session]?.items ?? [], it = items2.find((x) => x.key === key);
  if (!it) throw new BrainError("Упражнение не найдено");
  const slots = { ipress: ["ipress", "hpress"], hpull: ["hpull", "vpull"], vpull: ["vpull", "hpull"], squat: ["squat", "lunge"], glute: ["glute", "hinge"] }[it.slot] ?? [it.slot];
  const here = new Set(items2.map((x) => x.ex));
  return slots.flatMap((s) => candidates2(s, p)).filter((e) => !here.has(e.id));
}
function swap(st0, session, key, to, p) {
  const options2 = swapOptions(st0, session, key, p), st = clone(st0), items2 = st.sessions[session].items, i = items2.findIndex((x) => x.key === key);
  if (items2.some((x) => x.ex === to)) throw new BrainError("Это упражнение уже есть в тренировке");
  if (!options2.some((c) => c.id === to)) throw new BrainError("Это упражнение тебе сейчас не подходит");
  items2[i] = replaceItem(items2[i], EX[to], PROGRAM[st.program], p);
  return st;
}
function carry(old, now) {
  if (!old) return now;
  const best = {}, reps = {}, free = (i) => i.mode === "reps" || i.mode === "time";
  for (const i of all(old)) {
    if (i.e1) best[i.ex] = Math.max(best[i.ex] ?? 0, i.e1);
    if (free(i)) reps[i.ex] = i;
  }
  for (const i of all(now)) {
    const b = best[i.ex], r = reps[i.ex];
    if (b != null && weighted(EX[i.ex])) seed2(i, b);
    else if (r && free(i)) {
      i.target = Math.max(i.lo, Math.min(i.hi, r.target));
      i.w = r.w;
    }
  }
  now.banned = [...old.banned];
  now.history = [...old.history, old.program].slice(-6);
  return now;
}
function adherence(st, doneDates, today, p) {
  if (st.n <= 2 || st.proposal || st.done < (st.snooze ?? 0) || diffDays(today, st.start) < 21) return null;
  const since = addDays(today, -21), got = doneDates.filter((d) => d >= since).length;
  if (!got || got > 0.6 * st.n * 3) return null;
  const n = Math.max(2, round(got / 3)), b = choose({ ...p, days: spreadDays(p.days, n) }, [], st.banned)[0];
  if (!b) return null;
  const name = PROGRAM[b.program].name;
  return { type: "fewer", program: b.program, name, days: n, text: `За три недели получилось ${got} из ${st.n * 3} тренировок. Давай подстроим план под жизнь: «${name}», ${b.n} раза в неделю. Веса сохраню.` };
}

// src/client.ts
var newClient = () => ({ version: 1, profile: null, state: null, workouts: [], body: [] });
var MAX_PER_DAY = 20;
var activeWorkout = (c) => [...c.workouts].reverse().find((w) => w.status === "active") ?? null;
var done = (c) => c.workouts.filter((w) => w.status === "done");
function need(c) {
  if (!c.profile) throw new BrainError("Сначала заполни анкету");
  if (!c.state) throw new BrainError("Сначала выбери программу");
  return { st: c.state, p: c.profile };
}
var idle = (c) => {
  if (activeWorkout(c)) throw new BrainError("Сначала закончи открытую тренировку");
};
var same = (a, b) => {
  if (a == null || b == null || typeof a !== "object" || typeof b !== "object") return (a ?? null) === (b ?? null);
  const x = a, y = b;
  return Object.keys(x).length === Object.keys(y).length && Object.keys(x).every((k) => k in y && same(x[k], y[k]));
};
function settle(c) {
  const { state: st, profile: p } = c;
  if (!st || !p || activeWorkout(c) || !(st.stale || unsafe(st, p))) return;
  const [now, changes2] = refit(st, p);
  if (now) {
    delete now.stale;
    now.changes = changes2;
  }
  c.state = now;
}
function trimActive(c) {
  const w = activeWorkout(c);
  if (!w) return;
  const items2 = w.plan.items.filter((i) => fits(EX[i.ex], c.profile) || w.logs[i.key]?.sets?.length);
  if (!items2.length) w.status = "stopped";
  else w.plan.items = items2;
}
function programView(b) {
  const pr = PROGRAM[b.program];
  return {
    id: pr.id,
    name: pr.name,
    kind: pr.kind,
    tagline: pr.tagline,
    who: pr.who,
    how: pr.how,
    weeks: pr.weeks,
    n: b.n,
    origin: pr.origin,
    sessions: b.sessions.map((s) => ({ name: s.name, minutes: minutes(s.items), items: s.items.map((i) => ({ ...card(EX[i.ex]), ...i, time: isTime(EX[i.ex]) })) })),
    volume: volume(b.sessions, b.n),
    cites: pr.cites.map((id) => ({ ...SOURCES[id], id }))
  };
}
function options(c) {
  if (!c.profile) throw new BrainError("Сначала заполни анкету");
  const p = c.profile, screen2 = screen(p);
  if (screen2.status !== "ok") return { screen: screen2, options: [], total: 0, approach: null, rejected: [] };
  const opts = choose(p, [], c.state?.banned ?? []);
  return {
    screen: screen2,
    total: opts.length,
    approach: approach(p, opts),
    options: opts.slice(0, 8).map((o) => ({ ...programView(o), why: o.why, explain: explain(p, o) })),
    rejected: rejected(p).map((r) => ({ ...r, name: PROGRAM[r.id].name }))
  };
}
function saveProfile(c0, raw, today) {
  const { profile: p, errors } = validate(raw), c = clone(c0), old = c.profile;
  if (Object.keys(errors).length) throw new BrainError("Не все ответы заполнены", errors);
  if (p.age < 14) throw new BrainError("Приложение для людей с 14 лет", { age: "Приложение для людей с 14 лет" });
  for (const t of Object.values(p.targets)) t.since ??= today;
  if (old?.live && old.sleep_h === p.sleep_h && old.stress === p.stress) p.live = old.live;
  c.profile = p;
  const screen2 = screen(p);
  if (screen2.status !== "ok") {
    for (const w of c.workouts) if (w.status === "active") w.status = "stopped";
    c.state = null;
    return { client: c, screen: screen2, changes: [] };
  }
  let changes2 = [];
  if (c.state && Object.keys(p).some((k) => k !== "live" && !same(old?.[k], p[k]))) {
    trimActive(c);
    c.state.stale = true;
    settle(c);
    changes2 = c.state?.changes ?? [];
  }
  return { client: c, screen: screen2, changes: changes2 };
}
function begin(c, p, id, today) {
  const old = c.state, b = choose(p, [], old?.banned ?? []).find((o) => o.program === id);
  if (!b) return null;
  const st = carry(old, newState(b, p, today));
  if (old) st.last = old.last;
  return st;
}
function startProgram(c0, id, today) {
  const c = clone(c0);
  if (!c.profile) throw new BrainError("Сначала заполни анкету");
  if (screen(c.profile).status !== "ok") throw new BrainError("Сначала нужен допуск врача");
  const st = begin(c, c.profile, id, today);
  if (!st) throw new BrainError("Эта программа тебе не подходит");
  idle(c);
  c.state = st;
  return c;
}
function answerProposal(c0, accept, today) {
  const c = clone(c0), { st, p } = need(c), pr = st.proposal;
  if (!pr) throw new BrainError("Предложения уже нет");
  if (!accept) {
    st.proposal = null;
    st.snooze = st.done + st.n * 3;
    return c;
  }
  idle(c);
  const now = begin(c, pr.type === "fewer" ? { ...p, days: spreadDays(p.days, pr.days) } : p, pr.program, today);
  if (!now) throw new BrainError("Анкета изменилась, выбери программу заново");
  c.state = now;
  return c;
}
function open(c0, today) {
  const c = clone(c0), p = c.profile, none = { screen: p && screen(p), program: null, plan: null, week: 0, upcoming: [], explain: [], goals: [], active: null };
  settle(c);
  if (!p || !c.state) return { client: c, home: none };
  const [st, note] = afterBreak(c.state, today), ws = done(c), prop = adherence(st, ws.map((w) => w.day), today, p);
  if (prop) st.proposal = prop;
  if (note) st.break_note = note;
  c.state = st;
  return {
    client: c,
    home: {
      screen: none.screen,
      program: programView(st),
      plan: todayPlan(st, p),
      week: weekOf(st),
      upcoming: upcoming(st, today, 24),
      explain: explain(p, { ...st, cut: 0 }),
      goals: view(p, ws, st, today),
      active: activeWorkout(c)
    }
  };
}
var pasts = (c) => done(c).slice(-12);
function examine(c, raw) {
  const { st, p } = need(c), { pre, errors } = checkPre(raw);
  if (Object.keys(errors).length) throw new BrainError("Ответь на все вопросы", errors);
  const ready = readiness(pre, p, pasts(c).map((w) => w.pre));
  return { pre, ready, plan: ready.mode === "stop" ? null : todayPlan(st, p, pre, ready.mode === "postpone" ? { mode: "easy" } : ready) };
}
var check = (c, raw) => {
  const { ready, plan } = examine(c, raw);
  return { ready, plan };
};
function startWorkout(c0, raw, today) {
  const c = clone(c0), open2 = activeWorkout(c);
  if (open2) return { client: c, workout: open2 };
  if (c.workouts.filter((w) => w.day === today).length >= MAX_PER_DAY) throw new BrainError("На сегодня тренировок достаточно. Продолжим завтра.");
  settle(c);
  const { pre, ready, plan } = examine(c, raw);
  if (!plan || pre.alarm !== "none" || pre.pain >= 7) throw new BrainError(ready.text);
  const workout = {
    id: Math.max(0, ...c.workouts.map((w) => w.id)) + 1,
    program: c.state.program,
    day: today,
    status: "active",
    pre,
    ready: ready.mode === "postpone" ? { ...ready, mode: "easy" } : ready,
    plan,
    logs: {}
  };
  c.workouts.push(workout);
  return { client: c, workout };
}
function postpone(c0, days2, today) {
  if (![1, 2, 3, 7].includes(days2)) throw new BrainError("На сколько дней перенести?");
  const c = clone(c0);
  need(c).st.not_before = addDays(today, days2);
  return c;
}
function cleanLogs(plan, raw) {
  const out = {}, ok = (v, lo, hi) => isNum(v) && v >= lo && v <= hi;
  for (const it of plan.items) {
    const x = isObj(raw) ? raw[it.key] : null;
    if (!isObj(x)) continue;
    const sets = (Array.isArray(x.sets) ? x.sets : []).slice(0, 10).filter((s) => isObj(s) && ok(s.r, 0, 600)).map((s) => ({ w: ok(s.w, 0, 600) && s.w > 0 ? s.w : null, r: int(s.r) }));
    out[it.key] = { sets, rir: ok(x.rir, 0, 5) ? int(x.rir) : null, form: x.form !== false, pain: ok(x.pain, 0, 10) ? int(x.pain) : 0 };
  }
  return out;
}
function own(c, id) {
  const w = c.workouts.find((w2) => w2.id === id);
  if (!w) throw new BrainError("Тренировка не найдена");
  return w;
}
function saveLogs(c0, id, logs) {
  const c = clone(c0), w = own(c, id);
  if (w.status !== "active") throw new BrainError("Тренировка уже закрыта");
  w.logs = cleanLogs(w.plan, logs);
  return c;
}
function cancelWorkout(c0, id) {
  const c = clone(c0);
  if (own(c, id).status !== "active") throw new BrainError("Закрытую тренировку удалить нельзя");
  c.workouts = c.workouts.filter((w) => w.id !== id);
  return c;
}
function finishWorkout(c0, id, body = {}) {
  const c = clone(c0), w = own(c, id);
  if (w.status === "done") return { client: c, result: w.result };
  let { st, p } = need(c);
  const logs = cleanLogs(w.plan, body.logs ?? w.logs), t = w.day, before = pasts(c);
  if (!Object.values(logs).some((x) => x.sets.length)) throw new BrainError("Отметь хотя бы один подход");
  for (const it of w.plan.items) {
    const s = logs[it.key]?.sets ?? [];
    if (it.calibrate && s.length && !s.some((x) => x.w)) throw new BrainError(`Впиши вес: ${it.name}`);
  }
  const [now, res] = finish(st, w.plan, logs, p, w.ready, t, [...before.map((x) => x.ready.score), w.ready.score]);
  st = now;
  res.prev_tonnage = [...done(c)].reverse().find((x) => x.program === w.program && x.plan.session === w.plan.session)?.result?.tonnage ?? null;
  const won = reached(p, w.plan, logs);
  if (won.length) {
    for (const g of won) p.targets[g].done = t;
    res.goals = won.map((g) => ({ lift: g, name: LIFTS[g], text: text(g, p.targets[g]) }));
  }
  if (st.attempt && won.includes(st.attempt)) st.attempt = null;
  delete st.break_note;
  delete st.changes;
  const since = addDays(t, -21), [q, note] = recheck(p, [...done(c).filter((x) => x.day >= since).map((x) => x.pre), w.pre], t);
  p = q;
  if (note) {
    const [fresh, changes2] = refit(st, p, recovery(p)[0] < 2 ? "Восстановление стало слабее" : "Восстановление изменилось");
    if (fresh && changes2.length) {
      st = fresh;
      res.notes.push({ t: "Восстановление пересчитано", d: [note, ...changes2].join(" "), src: "product" });
      res.next = upcoming(st, t, 1)[0] ?? null;
    }
  }
  const comment = cut(body.comment, 1e3);
  res.notes.push(...fromComment(comment, p));
  Object.assign(w, { status: "done", logs, comment, result: res });
  c.state = st;
  c.profile = p;
  return { client: c, result: res };
}
function swapList(c, session, key) {
  const { st, p } = need(c);
  return swapOptions(st, session, key, p).slice(0, 12).map(card);
}
function swapExercise(c0, session, key, to) {
  const c = clone(c0), { st, p } = need(c);
  idle(c);
  c.state = swap(st, session, key, to, p);
  return c;
}
function saveGoals(c0, raw, today) {
  const c = clone(c0), { st, p } = need(c), { targets: now, error } = parse(raw), old = p.targets ?? {};
  idle(c);
  if (error) throw new BrainError(error);
  for (const [k, v] of Object.entries(now)) {
    const o = old[k];
    if (o && o.w === v.w && o.r === v.r) {
      v.since = o.since || today;
      v.done = o.done;
      continue;
    }
    v.since = today;
    v.done = null;
    const why = blocked(k, p, v);
    if (why) throw new BrainError(`${LIFTS[k]}: ${why}`);
  }
  p.targets = now;
  const next = retarget(st, p, PROGRAM[st.program]), stale = next.proposal?.type === "goal";
  if (!same(now, old) && Object.entries(now).some(([k, v]) => !same(old[k], v))) next.proposal = forGoals(next, p) ?? (stale ? null : next.proposal);
  else if (stale) next.proposal = null;
  c.state = next;
  return c;
}
function goalsView(c, today) {
  if (!c.profile) throw new BrainError("Сначала заполни анкету");
  const p = c.profile;
  return { goals: view(p, done(c), c.state, today), lifts: Object.entries(LIFTS).map(([id, name]) => ({ id, name, reps: isReps(id), blocked: blocked(id, p) })) };
}
function tryGoal(c0, lift, today) {
  const c = clone(c0), { st, p } = need(c);
  idle(c);
  if (lift && !view(p, done(c), st, today).find((g) => g.lift === lift)?.can_try) throw new BrainError("Для проверки ещё рано: сначала подведём к ней рабочие веса");
  st.attempt = lift;
  return c;
}
function saveBodyWeight(c0, w, today) {
  if (!isNum(w) || w < 30 || w > 250) throw new BrainError("Введи вес от 30 до 250 кг");
  const c = clone(c0);
  c.body = [...c.body.filter((b) => b.day !== today), { day: today, w }].sort((a, b) => a.day < b.day ? -1 : 1);
  if (c.profile) c.profile.weight_kg = w;
  return c;
}
function progress(c, today) {
  const lifts2 = {}, muscle = {}, ws = done(c);
  for (const w of ws) for (const it of w.plan.items) {
    const lg = w.logs[it.key], e = EX[it.ex];
    if (!lg?.sets.length) continue;
    const loaded = weighted(e) && !it.time, v = loaded ? best1(lg) : Math.max(...lg.sets.map((s) => s.r));
    if (v) (lifts2[it.ex] ??= { id: it.ex, name: e.name, unit: loaded ? "кг" : it.time ? "сек" : "повт.", main: it.main, pts: [] }).pts.push([w.day, round(v, 1)]);
    if (diffDays(today, w.day) >= 7 || NOT_VOLUME.has(e.slot)) continue;
    for (const m of e.main) muscle[m] = (muscle[m] ?? 0) + lg.sets.length;
    for (const m of e.help) muscle[m] = (muscle[m] ?? 0) + lg.sets.length * 0.5;
  }
  return { lifts: Object.values(lifts2).sort((a, b) => b.pts.length - a.pts.length || Number(b.main) - Number(a.main)), week_volume: muscle, history: [...ws].reverse().slice(0, 60), body: c.body };
}
function catalog(c) {
  const p = c.profile, ok = !!p && screen(p).status === "ok", rank = new Map(ok ? choose(p, [], c.state?.banned ?? []).map((o, i) => [o.program, i]) : []);
  const strong = (o) => Object.entries(o).filter((x) => x[1] >= 2).map((x) => x[0]);
  return PROGRAMS.map((x) => ({
    id: x.id,
    name: x.name,
    kind: x.kind,
    tagline: x.tagline,
    sex: x.sex,
    places: x.places.length ? uniq(x.places) : x.body_only || x.nw ? ["gym", "home", "outdoor"] : ["gym"],
    goals: strong(x.goals),
    exp: strong(x.exp),
    days: x.per_week,
    weeks: x.weeks,
    best: rank.get(x.id) ?? null,
    now: c.state?.program === x.id,
    reason: ok ? eligible(x, p) || (rank.has(x.id) ? "" : "мало подходящих упражнений") : p ? "сначала разрешение врача" : "сначала анкета"
  }));
}
function catalogProgram(c, id) {
  const pr = PROGRAM[id], p = c.profile;
  if (!pr) throw new BrainError("Такой программы нет");
  if (!p || screen(p).status !== "ok") throw new BrainError(p ? "Сначала нужен допуск врача" : "Сначала заполни анкету");
  const b = assemble(pr, p, c.state?.banned ?? []), reason = eligible(pr, p);
  return { ...programView(b), reason, now: c.state?.program === id, why: reason ? [] : score(pr, b, p)[1], explain: reason ? [] : explain(p, b) };
}

// src/questions.ts
var questions_exports = {};
__export(questions_exports, {
  PRESETS: () => PRESETS,
  REPORT: () => REPORT,
  answered: () => answered,
  preQuestions: () => preQuestions,
  questions: () => questions,
  toProfile: () => toProfile
});

// data/questions.json
var questions_default = {
  profile: [
    { screen: "goal", title: "Чего хочешь добиться?", why: "Цель решает, сколько повторов, подходов и какая программа тебе нужна.", fields: [{ id: "goal", type: "single", label: "Чего хочешь добиться?", options: [{ value: "mass", label: "Набрать мышцы" }, { value: "strength", label: "Стать сильнее" }, { value: "recomp", label: "Подтянуть форму" }, { value: "cut", label: "Похудеть и сохранить мышцы" }, { value: "health", label: "Здоровье и тонус" }], optional: false }] },
    { screen: "sex", title: "Твой пол", why: "Есть женские и мужские версии программ: они отличаются тем, какие мышцы получают больше работы. Правила роста одинаковые.", fields: [{ id: "sex", type: "single", label: "Твой пол", options: [{ value: "m", label: "Мужской" }, { value: "f", label: "Женский" }], optional: false }] },
    { screen: "body", title: "О тебе", why: "По возрасту и весу тела выбираю нагрузку на суставы и подходящие упражнения.", fields: [{ id: "age", type: "number", label: "Возраст", unit: "лет", min: 10, max: 90, optional: false }, { id: "height_cm", type: "number", label: "Рост", unit: "см", min: 120, max: 230, optional: false }, { id: "weight_kg", type: "number", label: "Вес", unit: "кг", min: 30, max: 250, optional: false }] },
    { screen: "health_flags", title: "Есть что-то из этого?", why: "Если да, сначала нужно разрешение врача. Это важнее любой программы.", fields: [{ id: "health_flags", type: "multi", label: "Есть что-то из этого?", options: [{ value: "none", label: "Ничего из этого" }, { value: "heart", label: "Болезнь сердца" }, { value: "pressure", label: "Высокое давление" }, { value: "chest_pain", label: "Боль в груди или обмороки при нагрузке" }, { value: "surgery", label: "Операция за последние полгода" }, { value: "hernia", label: "Грыжа с симптомами" }, { value: "diabetes", label: "Диабет" }, { value: "pregnancy", label: "Беременность или недавние роды" }], none: "none", optional: false }] },
    { screen: "doctor_ok", title: "Врач разрешил силовые тренировки?", why: "С разрешением составлю щадящий план с большим запасом сил. Без него программу не выдам.", fields: [{ id: "doctor_ok", type: "single", label: "Врач разрешил силовые тренировки?", options: [{ value: true, label: "Да, разрешил" }, { value: false, label: "Нет или пока неизвестно" }], optional: false, when: "отмечена болезнь, кроме беременности" }] },
    { screen: "limitations", title: "Что беспокоит при движении?", why: "Сразу уберу упражнения, которые нагружают это место.", fields: [{ id: "limitations", type: "multi", label: "Что беспокоит при движении?", options: [{ value: "none", label: "Ничего" }, { value: "lower_back", label: "Поясница" }, { value: "knee", label: "Колени" }, { value: "shoulder", label: "Плечи" }, { value: "elbow", label: "Локти" }, { value: "wrist", label: "Запястья" }, { value: "hip", label: "Тазобедренные суставы" }, { value: "neck", label: "Шея" }], none: "none", optional: false }] },
    { screen: "experience", title: "Сколько тренируешься с отягощениями?", why: "Новичку нужна простая структура, опытному больше работы и другой способ прибавлять.", fields: [{ id: "experience", type: "single", label: "Сколько тренируешься с отягощениями?", options: [{ value: "novice", label: "Меньше полугода" }, { value: "inter", label: "От полугода до 2–3 лет" }, { value: "adv", label: "Больше 3 лет" }], optional: false }] },
    { screen: "layoff", title: "Был перерыв?", why: "После паузы начинаем легче, иначе первая неделя выбьет из колеи.", fields: [{ id: "layoff", type: "single", label: "Был перерыв?", options: [{ value: "none", label: "Нет, тренируюсь регулярно", hint: "Или это начало" }, { value: "short", label: "От 3 недель до 4 месяцев" }, { value: "long", label: "Больше 4 месяцев" }], optional: false }] },
    { screen: "place", title: "Где будешь тренироваться?", why: "Дальше отметишь, что там есть. В плане будет только это.", fields: [{ id: "place", type: "single", label: "Где будешь тренироваться?", options: [{ value: "gym", label: "В зале" }, { value: "home", label: "Дома" }, { value: "outdoor", label: "На площадке" }, { value: "mixed", label: "В разных местах" }], optional: false }] },
    { screen: "equipment", title: "Что там есть?", why: "Отметь только то, чем реально можешь пользоваться.", fields: [{ id: "equipment", type: "multi", label: "Что там есть?", options: [{ value: "none", label: "Ничего, только своё тело" }, { value: "barbell", label: "Штанга и блины" }, { value: "rack", label: "Стойки или рама" }, { value: "bench", label: "Скамья" }, { value: "dumbbells", label: "Гантели" }, { value: "kettlebell", label: "Гири" }, { value: "pullup_bar", label: "Турник" }, { value: "dip_bars", label: "Брусья" }, { value: "cable", label: "Блочная рама, кроссовер" }, { value: "leg_press", label: "Жим ногами" }, { value: "leg_machines", label: "Разгибание и сгибание ног" }, { value: "press_machine", label: "Жимовые тренажёры" }, { value: "row_machine", label: "Тяга с опорой грудью" }, { value: "calf_machine", label: "Тренажёр для икр" }, { value: "back_ext", label: "Скамья для гиперэкстензии" }, { value: "trap_bar", label: "Трэп-гриф" }, { value: "bands", label: "Резинки" }, { value: "trx", label: "Петли TRX или кольца" }, { value: "smith", label: "Машина Смита" }, { value: "hack", label: "Гакк-машина" }, { value: "pec_deck", label: "Тренажёр «бабочка»" }, { value: "hip_machine", label: "Сведение и разведение ног" }, { value: "assist", label: "Гравитрон, помощь в подтягиваниях" }, { value: "cardio", label: "Велотренажёр или гребля" }, { value: "ball", label: "Фитбол" }, { value: "wheel", label: "Ролик для пресса" }, { value: "rope", label: "Скакалка" }], none: "none", optional: false }] },
    { screen: "weights", title: "Какие веса доступны?", why: "Чтобы не предлагать гантели, которых нет, и прибавлять ровно на твой шаг.", fields: [{ id: "db_max", type: "number", label: "Самая тяжёлая гантель или гиря", unit: "кг", min: 1, max: 100, optional: false, when: "есть гантели или гиря" }, { id: "bar_jump", type: "number", label: "Наименьшая прибавка на штангу, две стороны вместе", unit: "кг", hint: "Обычно 2,5 кг: по блину 1,25 на сторону", min: 0.25, max: 10, optional: false, when: "есть штанга" }] },
    { screen: "known", title: "Знаешь свои рабочие веса?", why: "Впиши недавний подход в чистой технике. Не знаешь: пропусти, подберём на первой тренировке. Придумывать не буду.", fields: [{ id: "known", type: "lifts", label: "Знаешь свои рабочие веса?", optional: true, when: "есть инвентарь хотя бы для одного движения из списка" }] },
    { screen: "targets", title: "Есть цель в конкретном упражнении?", why: "Например, жим лёжа 110 кг на 1. До трёх целей. Закреплю эти упражнения в программе, подстрою повторы и покажу путь до цели. Нет цели: пропусти.", fields: [{ id: "targets", type: "goals", label: "Есть цель в конкретном упражнении?", optional: true, when: "есть инвентарь хотя бы для одного движения из списка", maxChoices: 3 }] },
    { screen: "reps", title: "Сколько раз подряд?", why: "По этому выберу вариант подтягиваний и отжиманий по силам. Не знаешь: оставь пустым.", fields: [{ id: "max_pushups", type: "number", label: "Отжимания от пола", unit: "раз", min: 0, max: 200, optional: true }, { id: "max_pullups", type: "number", label: "Подтягивания", unit: "раз", min: 0, max: 60, optional: true }] },
    { screen: "recovery", title: "Как ты восстанавливаешься?", why: "Сон, стресс и работа решают, сколько тренировок пойдёт в рост, а сколько в усталость.", fields: [{ id: "sleep_h", type: "number", label: "Обычный сон", unit: "часов", min: 3, max: 12, optional: false }, { id: "stress", label: "Стресс", type: "scale", options: [{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }, { value: 4, label: "4" }, { value: 5, label: "5" }], from: "спокойно", to: "очень сильный", optional: false }, { id: "job_load", label: "Нагрузка на работе", type: "scale", options: [{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }, { value: 4, label: "4" }, { value: 5, label: "5" }], from: "сижу", to: "тяжёлый труд", optional: false }] },
    { screen: "sport_days", title: "Другой спорт или тяжёлые нагрузки?", why: "Футбол, бег, единоборства забирают силы. Учту их в объёме.", fields: [{ id: "sport_days", type: "single", label: "Другой спорт или тяжёлые нагрузки?", options: [{ value: 0, label: "Нет" }, { value: 1, label: "1 день в неделю" }, { value: 3, label: "2–3 дня в неделю" }, { value: 5, label: "4 дня и больше" }], optional: false }] },
    { screen: "sport_kind", title: "Какой это спорт?", why: "Мышцам, которые там уже работают, дам меньше подходов.", fields: [{ id: "sport_kind", type: "single", label: "Какой это спорт?", options: [{ value: "legs", label: "Бег, футбол, велосипед", hint: "Больше работают ноги" }, { value: "upper", label: "Плавание, гребля, теннис", hint: "Больше работают спина и плечи" }, { value: "fight", label: "Единоборства", hint: "Работает всё тело" }, { value: "light", label: "Йога, ходьба", hint: "Лёгкая нагрузка" }], optional: false, when: "другой спорт хотя бы день в неделю" }] },
    { screen: "schedule", title: "Когда можешь тренироваться?", why: "Отметь все удобные дни. Я выберу из них столько, сколько нужно, с ровным отдыхом.", fields: [{ id: "days", type: "multi", label: "Дни недели", options: [{ value: 0, label: "пн" }, { value: 1, label: "вт" }, { value: 2, label: "ср" }, { value: 3, label: "чт" }, { value: 4, label: "пт" }, { value: 5, label: "сб" }, { value: 6, label: "вс" }], minChoices: 2, optional: false }, { id: "session_min", type: "single", label: "Сколько минут на тренировку?", options: [{ value: 30, label: "30" }, { value: 40, label: "40" }, { value: 50, label: "50" }, { value: 60, label: "60" }, { value: 75, label: "75" }, { value: 90, label: "90 и больше" }], optional: false }] },
    { screen: "priorities", title: "Какие мышцы важнее?", why: "Можно выбрать до двух. Добавлю на них работы.", fields: [{ id: "priorities", type: "multi", label: "Какие мышцы важнее?", options: [{ value: "none", label: "Всё равномерно" }, { value: "chest", label: "Грудь" }, { value: "back", label: "Спина" }, { value: "shoulders", label: "Плечи" }, { value: "arms", label: "Руки" }, { value: "legs", label: "Ноги" }, { value: "glutes", label: "Ягодицы" }, { value: "abs", label: "Пресс" }], none: "none", maxChoices: 2, optional: false }] },
    { screen: "style", title: "Какой подход ближе?", why: "Макроберт советует мало упражнений и долгий рост весов. Современные схемы дают больше объёма. Работают оба.", fields: [{ id: "style", type: "single", label: "Какой подход ближе?", options: [{ value: "any", label: "Выбери за меня", hint: "По цели, опыту и восстановлению" }, { value: "brief", label: "Коротко и тяжело", hint: "2–3 тренировки, мало упражнений, в духе Макроберта" }, { value: "volume", label: "Больше работы", hint: "3–5 тренировок, больше подходов и упражнений" }], optional: false }] }
  ],
  pre: [
    { optional: false, id: "alarm", type: "single", label: "Есть что-то из этого?", options: [{ value: "none", label: "Нет" }, { value: "ill", label: "Болею, температура" }, { value: "heart", label: "Боль в груди, обморок, одышка" }] },
    { optional: false, id: "sleep_h", type: "scale", label: "Сколько часов сна?", options: [{ value: 4, label: "≤4" }, { value: 5, label: "5" }, { value: 6, label: "6" }, { value: 7, label: "7" }, { value: 8, label: "8" }, { value: 9, label: "9+" }] },
    { optional: false, id: "meals", type: "scale", label: "Сколько раз сегодня была еда?", options: [{ value: 0, label: "0" }, { value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }, { value: 4, label: "4+" }] },
    { optional: false, id: "last_meal_h", type: "single", label: "Когда последний приём пищи?", options: [{ value: 0.5, label: "Только что" }, { value: 2, label: "1–3 часа назад" }, { value: 4, label: "3–5 часов" }, { value: 6, label: "Давно" }] },
    { optional: true, id: "food_kind", type: "single", label: "Какая была еда?", options: [{ value: "full", label: "Нормальная еда" }, { value: "snack", label: "Только перекусы" }], when: "еда сегодня была" },
    { optional: false, id: "energy", label: "Сколько сил?", type: "scale", options: [{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }, { value: 4, label: "4" }, { value: 5, label: "5" }], from: "сил нет", to: "полон сил" },
    { optional: false, id: "sore", type: "multi", label: "Что ещё болит после прошлых тренировок?", none: "none", options: [{ value: "none", label: "Ничего" }, { value: "legs", label: "Ноги" }, { value: "back", label: "Спина" }, { value: "chest", label: "Грудь" }, { value: "shoulders", label: "Плечи" }, { value: "arms", label: "Руки" }] },
    { optional: false, id: "activity", type: "single", label: "Другая нагрузка за сутки?", options: [{ value: "none", label: "Нет" }, { value: "light", label: "Прогулка" }, { value: "medium", label: "Бег, игра, плавание" }, { value: "hard", label: "Матч или тяжёлая работа" }] },
    { optional: false, id: "stress", label: "Стресс", type: "scale", options: [{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }, { value: 4, label: "4" }, { value: 5, label: "5" }], from: "спокойно", to: "очень сильный" },
    { optional: false, id: "pain", type: "single", label: "Боль в суставах или спине", options: [{ value: 0, label: "Нет" }, { value: 2, label: "Чуть-чуть" }, { value: 5, label: "Мешает" }, { value: 8, label: "Сильная" }] },
    { optional: true, id: "time", type: "single", label: "Сколько времени есть?", options: [{ value: null, label: "Как в плане" }, { value: 30, label: "30 минут" }, { value: 45, label: "45 минут" }, { value: 60, label: "Час" }] }
  ],
  report: { perExercise: [{ id: "sets", type: "sets", label: "Вес и повторы каждого сделанного подхода", optional: false }, { id: "rir", type: "scale", label: "Сколько ещё повторов вышло бы в последнем подходе?", options: [{ value: 0, label: "0" }, { value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }, { value: 4, label: "4+" }], optional: true, when: "упражнение на повторы, не на время" }, { id: "form", type: "flag", label: "Техника ломалась", sends: false, optional: true }, { id: "pain", type: "single", label: "Была боль", hint: "Резкая боль: остановись и не доделывай упражнение.", options: [{ value: 0, label: "Не было" }, { value: 2, label: "Слегка, не мешало" }, { value: 5, label: "Мешало" }, { value: 8, label: "Резкая или сильная" }], optional: true }], overall: [{ id: "comment", type: "text", label: "Как прошло?", hint: "Необязательно: что понравилось, что мешало", max: 1e3, optional: true }] },
  presets: { gym: ["barbell", "rack", "bench", "dumbbells", "pullup_bar", "dip_bars", "cable", "leg_press", "leg_machines", "press_machine", "row_machine", "calf_machine", "back_ext", "smith", "pec_deck", "hip_machine", "cardio"], outdoor: ["pullup_bar", "dip_bars"] }
};

// src/questions.ts
var DATA = questions_default;
var PRESETS = DATA.presets;
var REPORT = DATA.report;
var list = (a, k) => Array.isArray(a[k]) ? a[k] : [];
function lifts(a, names2) {
  const own2 = new Set(list(a, "equipment"));
  return Object.entries(names2).filter(([k]) => hasEquip(EX[k], own2)).map(([id, name]) => ({ id, name, reps: isReps(id) }));
}
var SHOW = {
  doctor_ok: (a) => list(a, "health_flags").some((x) => x !== "none") && !list(a, "health_flags").includes("pregnancy"),
  db_max: (a) => list(a, "equipment").some((x) => x === "dumbbells" || x === "kettlebell"),
  bar_jump: (a) => list(a, "equipment").includes("barbell"),
  sport_kind: (a) => Number(a.sport_days ?? 0) > 0,
  known: (a) => lifts(a, LABELS.lifts).length > 0,
  targets: (a) => lifts(a, LABELS.goalLifts).length > 0,
  food_kind: (a) => Number(a.meals ?? 0) > 0
};
var visible = (f, a) => SHOW[f.id] && !SHOW[f.id](a) ? [] : [f.type === "lifts" ? { ...f, lifts: lifts(a, LABELS.lifts) } : f.type === "goals" ? { ...f, lifts: lifts(a, LABELS.goalLifts) } : f];
var questions = (answers = {}) => DATA.profile.map((s) => ({ ...s, fields: s.fields.flatMap((f) => visible(f, answers)) })).filter((s) => s.fields.length);
var preQuestions = (answers = {}) => DATA.pre.flatMap((f) => visible(f, answers));
var answered = (fields, a) => fields.every((f) => {
  const v = a[f.id];
  return f.optional || (Array.isArray(v) ? v.length >= (f.minChoices ?? 1) : v !== void 0 && v !== null);
});
function toProfile(a) {
  const keep = (k, names2) => {
    const ok = new Set(lifts(a, names2).map((x) => x.id)), v = a[k];
    return Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([id, x]) => ok.has(id) && x && (x.w != null || x.r != null)));
  };
  return { ...a, max_pullups: a.max_pullups ?? null, max_pushups: a.max_pushups ?? null, known: keep("known", LABELS.lifts), targets: keep("targets", LABELS.goalLifts) };
}

// src/tips.ts
var lim = (...x) => (p) => p.limitations.some((l) => x.includes(l));
var ill = (...x) => (p) => p.health_flags.some((l) => x.includes(l));
var WHEN = [
  (p) => (p.live ?? p).sleep_h < 7,
  (p) => (p.live ?? p).stress >= 4,
  (p) => p.job_load >= 4,
  (p) => p.job_load === 1,
  (p) => !["barbell", "dumbbells", "kettlebell", "cable", "leg_press", "press_machine", "smith", "hack"].some((x) => p.equipment.includes(x)),
  (p) => p.goal === "strength",
  (p) => p.goal === "mass",
  (p) => p.goal === "cut",
  (p) => p.goal === "recomp",
  (p) => p.goal === "health",
  (p) => p.experience === "novice",
  (p) => p.experience === "adv",
  (p) => p.layoff !== "none",
  (p) => p.age < 18,
  (p) => p.age >= 55,
  lim("knee"),
  lim("lower_back"),
  lim("shoulder"),
  lim("elbow", "wrist"),
  lim("neck"),
  lim("hip"),
  ill("pressure"),
  ill("diabetes"),
  ill("heart", "chest_pain"),
  ill("hernia", "surgery"),
  (p) => p.sport_days >= 2 && p.sport_kind !== "light",
  (p) => p.max_pullups != null && p.max_pullups < 5 && p.equipment.includes("pullup_bar"),
  (p) => p.session_min <= 40
];
if (WHEN.length !== TIPS.personal.length) throw new Error("tips: число условий не совпадает с числом советов");
function pickTip(p, today) {
  const mine = TIPS.personal.filter((_, i) => WHEN[i](p)), all2 = TIPS.common, d = dayNumber(today), t = Math.floor(d / 3);
  return d % 3 === 2 || !mine.length ? all2[t % all2.length] : mine[(d - t) % mine.length];
}
export {
  BODY,
  BrainError,
  EX,
  EXERCISES,
  LABELS,
  PROGRAM,
  PROGRAMS,
  SOURCES,
  TOPICS,
  card,
  client_exports as client,
  engine_exports as engine,
  expert_exports as expert,
  goals_exports as goals,
  hasEquip,
  isTime,
  owned,
  pickTip,
  questions_exports as questions,
  setRules,
  training_exports as training,
  weighted
};
