export interface AudioTrackConfig {
  src: string;
  title: string;
  subtitle: string;
}

/**
 * Single configurable location for the supplied audio track.
 */
export const AUDIO_TRACK_CONFIG: AudioTrackConfig = {
  src: '/assets/aistudio/ssstik.io_1797203826308_e2671c54.mp3',
  title: 'غالية',
  subtitle: 'من قلبي ليكي',
};

export const EXPERIENCE_COPY = {
  title: 'رسالة من القلب',
  introText: 'هناك كلام كتير جوا قلبي، وحبيت أوصلهولك بطريقة مختلفة...',
  openButton: 'افتحي رسالتك',
  finalMainText: 'أحبكِ',
  finalSubText: 'ومن قلبي... ليكي.',
  restartButton: 'اقرئي الرسالة مرة أخرى',
} as const;

/**
 * Exact Arabic love letter text — preserved verbatim with natural paragraph breaks.
 */
export const EXACT_LOVE_LETTER_TEXT = `مش عارف أبدأ كلامي منين، بس عارف إن جوايا كلام كتير نفسي أقولهولك.
يمكن مش دايمًا بعرف أعبّر عن اللي جوايا، ويمكن ساعات الكلام بيكون أقل بكتير من اللي حاسس بيه، بس الحقيقة إن وجودك في حياتي بقى حاجة غالية عندي جدًا.

أنا مش بوعدك إن كل يوم هيكون مثالي، ولا إننا عمرنا ما هنختلف، بس بوعدك إني أحاول دايمًا أكون سبب في ضحكتك، مش في زعلك.
بوعدك أسمعك حتى لو معندكيش كلام، وأكون جنبك في الأيام اللي الدنيا فيها مش سهلة، وأفرح لفرحتك كأنها فرحتي.

عايزك تعرفي إنك مش مجرد شخص بحبه، إنتِ حد وجوده بيفرق معايا، وحد تفاصيله الصغيرة بتفضل في بالي، وضحكته قادرة تغيّر يوم كامل.
بحب كلامنا، وضحكتنا، وأبسط اللحظات اللي بتعدي بينا من غير ما نحس إنها هتفضل ذكريات جميلة في قلبي.

ولو في يوم حسّيتي إن الدنيا تقيلة عليكي، أتمنى تفتكري إن فيه قلب بيتمنالك الخير، وبيفرح لما يشوفك مبسوطة، ونفسه يشوفك دايمًا بخير.
أنا مش محتاج مناسبات عشان أقولك إنك غالية، ولا محتاج سبب عشان أفكرك إن مكانتك عندي كبيرة.

كل اللي عايز أقوله إن وجودك فرق، وإنك بقيتي جزء جميل من أيامي، وإن نفسي نفضل نختار بعض، ونفضل نحاول، ونعدّي كل حاجة وإحنا في ضهر بعض.
شكرًا إنك موجودة، وشكرًا على كل لحظة حلوة، وعلى كل ضحكة، وعلى كل إحساس جميل.

وأخيرًا...
لو كان لقلبي رسالة واحدة يفضل يقولها، فهي:
أنا بحبك، ومبسوط إنك في حياتي، ونفسي أفضل أشوف ضحكتك دايمًا.
من قلبي ليكي.`;

/**
 * Balanced cinematic dissolve fade-in timing — slightly brisker yet gentle.
 * Word fade duration: 720ms. Delay between words: 330ms.
 */
export const LETTER_TIMING = {
  wordDurationMs: 720,
  wordIntervalMs: 330,
  paragraphPauseMs: 480,
  endingTransitionDelayMs: 2200,
} as const;
