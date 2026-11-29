/**
 * بحث محلّي عربي الطابع، منقول من مشروع «السهل ويب» (src/components/search-box).
 * القائمة تُجلب مرة واحدة، وكل ضغطة مفتاح بعدها تُجاب هنا بلا طلب ولا تأخير:
 * يطابق صيغ الهمزة والياء والتاء المربوطة، ويتجاهل التشكيل والتطويل، ويقرأ
 * الأرقام العربية، ويجد الكلمة بصوتها ولو كُتبت بحروف لاتينية.
 */
export { LocalSearchIndex, foldText, highlightRanges, queryTokens } from './local-search';
export type { FoldedText, SearchableFields } from './local-search';
export { soundKey, querySoundKeys, wordSoundKeys } from './phonetic';
