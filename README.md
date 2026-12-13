# חזרה למורי דרך

אפליקציית חזרה ולימוד לקורס מורי דרך: שאלות אמריקאיות ונכון/לא נכון, לפי נושא, לפי מקום, ותרגול כללי על כל החומר.

## איך זה בנוי
- `www/` — האפליקציה עצמה (HTML/JS). `www/questions.json` הוא מאגר השאלות.
- `android/` — מעטפת אנדרואיד (WebView) שטוענת את `www/`.
- `tools/bundle.js` — בודק את המאגר ויוצר את `www/questions.js`, העותק שנארז בתוך ה-APK.

## עדכון שאלות
1. מוסיפים שאלות ל-`www/questions.json` ומעלים את `version` באחד.
2. `node tools/bundle.js`
3. דוחפים ל-`main`.

האפליקציה מורידה בכל פתיחה את `www/questions.json` מהמאגר הציבורי, ואם הגרסה חדשה יותר היא שומרת אותו לשימוש גם בלי אינטרנט. אין צורך להתקין APK חדש כדי לקבל שאלות חדשות.

כל דחיפה ל-`main` בונה APK חדש ב-GitHub Actions ומפרסמת אותו ב-Release בשם `latest`.

## פורמט שאלה
```json
{"id":"geo-mc-001","type":"mc","topic":"basics","places":["ramon"],"q":"...","options":["נכונה","שגויה","שגויה","שגויה"],"answer":0,"explain":"...","source":"geo-summary"}
{"id":"geo-tf-001","type":"tf","topic":"basics","places":[],"q":"...","answer":true,"explain":"...","source":"geo-summary"}
```
התשובות מעורבבות בכל הצגה, כך שמיקום התשובה הנכונה במאגר לא משנה.
