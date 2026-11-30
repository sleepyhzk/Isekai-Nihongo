// Ngôn ngữ đang học: "ja" (tiếng Nhật) hoặc "ko" (tiếng Hàn). Rỗng = chưa chọn, app sẽ hỏi.
export const getLang = () => { try { return localStorage.getItem("lang") || ""; } catch (e) { return ""; } };
export const setLang = l => { try { localStorage.setItem("lang", l); } catch (e) {} };
