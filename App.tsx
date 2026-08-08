import { useState, type ChangeEvent } from "react";
import "./App.css";
import { translations } from "./translations";
type Page = "home" | "scan" | "result";

type WasteResult = {
  itemName: string;
  material: string;
  category: string;
  recyclabilityStatus:
  | "recyclable"
  | "partially-recyclable"
  | "non-recyclable";
  recyclabilityNote: string;
  preparationSteps: string[];
  disposalGuidance: string;
  confidence: number;
  environmentalImpact: {
  title: string;
  description: string;
  benefits: string[];
};

reasoning: string[];
sustainabilityScore: number;
};

function App() {
  const [page, setPage] = useState<Page>("home");
  const [language, setLanguage] = useState<"en" | "mn">("en");
  const t = translations[language];
  const [imageUrl, setImageUrl] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const [mimeType, setMimeType] = useState("image/jpeg");
  const [result, setResult] = useState<WasteResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    setError("");
    setResult(null);
    setMimeType(file.type);
    setImageUrl(URL.createObjectURL(file));

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageBase64(reader.result);
      }
    };

    reader.onerror = () => {
      setError("The image could not be read. Please try another image.");
    };

    reader.readAsDataURL(file);
  }

  async function analyzeWaste() {
    if (!imageBase64) return;

    setIsAnalyzing(true);
    setError("");

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
  image: imageBase64,
  mimeType,
  language,
}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Waste analysis failed.");
      }

      setResult(data);
      setPage("result");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Waste analysis failed. Please try again."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  function resetApp() {
    setPage("home");
    setImageUrl("");
    setImageBase64("");
    setMimeType("image/jpeg");
    setResult(null);
    setError("");
    setIsAnalyzing(false);
  }

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
          min-width: 320px;
          background: #06130e;
          color: #f4fff8;
          font-family: Inter, Arial, Helvetica, sans-serif;
        }

        button,
        input {
          font: inherit;
        }

        button {
          -webkit-tap-highlight-color: transparent;
        }

        .site {
          min-height: 100vh;
          background:
            radial-gradient(circle at 15% 10%, rgba(38, 229, 157, 0.2), transparent 34%),
            radial-gradient(circle at 85% 85%, rgba(38, 229, 157, 0.1), transparent 30%),
            linear-gradient(135deg, #06130e 0%, #0a1d15 55%, #06130e 100%);
        }

        .navbar {
          width: min(1120px, calc(100% - 40px));
          margin: 0 auto;
          padding: 22px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 21px;
          font-weight: 800;
        }

        .logoMark {
          width: 39px;
          height: 39px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #2ee59d, #0b8d60);
          box-shadow: 0 8px 24px rgba(38, 229, 157, 0.22);
        }

        .languageButton {
          border: 1px solid rgba(255, 255, 255, 0.13);
          border-radius: 999px;
          padding: 10px 15px;
          background: rgba(255, 255, 255, 0.06);
          color: #d8f6e5;
          cursor: pointer;
        }

        .pageWrapper {
          width: min(1120px, calc(100% - 40px));
          margin: 0 auto;
          padding: 56px 0 80px;
        }

        .hero {
          min-height: 650px;
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 60px;
          align-items: center;
        }

        .eyebrow {
          display: inline-flex;
          padding: 8px 13px;
          border: 1px solid rgba(46, 229, 157, 0.24);
          border-radius: 999px;
          background: rgba(46, 229, 157, 0.08);
          color: #79edbc;
          font-size: 13px;
          font-weight: 700;
        }

        .heroTitle {
          margin: 22px 0 0;
          font-size: clamp(52px, 7vw, 86px);
          line-height: 0.98;
          letter-spacing: -4px;
        }

        .heroTitle span {
          color: #2ee59d;
        }

        .heroDescription {
          max-width: 590px;
          margin: 25px 0 0;
          color: #a7c8b6;
          font-size: 18px;
          line-height: 1.7;
        }

        .heroActions {
          margin-top: 34px;
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .primaryButton {
          min-height: 56px;
          padding: 0 23px;
          border: none;
          border-radius: 16px;
          background: linear-gradient(135deg, #2ee59d, #15b97a);
          color: #062017;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 14px 34px rgba(38, 229, 157, 0.24);
          transition: 0.2s ease;
        }

        .primaryButton:hover {
          transform: translateY(-2px);
        }

        .primaryButton:disabled {
          opacity: 0.42;
          cursor: not-allowed;
          transform: none;
        }

        .heroNote {
          color: #739887;
          font-size: 13px;
        }

        .previewCard,
        .appPanel {
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 30px;
          background: rgba(255, 255, 255, 0.055);
          box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35);
          backdrop-filter: blur(18px);
        }.hazardPanel {
  border: 2px solid rgba(255, 90, 90, 0.35);
  background: linear-gradient(
    180deg,
    rgba(70, 15, 15, 0.95),
    rgba(32, 18, 18, 0.98)
  );
}

.recyclablePanel {
  border: 2px solid rgba(46, 229, 157, 0.35);
  background: linear-gradient(
    180deg,
    rgba(18, 60, 38, 0.95),
    rgba(18, 35, 26, 0.98)
  );
}

.trashPanel {
  border: 2px solid rgba(170, 170, 170, 0.25);
  background: linear-gradient(
    180deg,
    rgba(48, 48, 48, 0.95),
    rgba(28, 28, 28, 0.98)
  );
}

        .previewCard {
          padding: 28px;
        }

        .previewHeader,
        .panelHeader {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .status,
        .tag {
          display: inline-flex;
          padding: 8px 11px;
          border-radius: 999px;
          background: rgba(46, 229, 157, 0.11);
          color: #79edbc;
          font-size: 12px;
          font-weight: 800;
        }.recyclableTag {
  background: rgba(46, 229, 157, 0.14);
  color: #79edbc;
  border: 1px solid rgba(46, 229, 157, 0.25);
}

.hazardTag {
  background: rgba(255, 88, 88, 0.14);
  color: #ff8f8f;
  border: 1px solid rgba(255, 88, 88, 0.28);
}

.trashTag {
  background: rgba(160, 160, 160, 0.14);
  color: #d7d7d7;
  border: 1px solid rgba(160, 160, 160, 0.28);
}

        .previewImageBox {
          height: 270px;
          margin-top: 28px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          display: grid;
          place-items: center;
          background: #081a13;
        }

        .scanIcon {
          font-size: 80px;
        }

        .resultMiniCard {
          margin-top: 20px;
          padding: 18px;
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.07);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .resultMiniCard p {
          margin: 5px 0 0;
          color: #8eb39f;
          font-size: 12px;
        }

        .appPanel {
          width: min(780px, 100%);
          margin: 20px auto 0;
          padding: 30px;
        }

        .backButton {
          border: none;
          padding: 0;
          background: transparent;
          color: #9cc5b1;
          font-weight: 700;
          cursor: pointer;
        }

        .panelTitle {
          margin: 10px 0 0;
          font-size: 30px;
          letter-spacing: -1px;
        }

        .panelSubtitle {
          margin: 9px 0 0;
          color: #91b5a2;
          line-height: 1.6;
        }

        .uploadArea {
          min-height: 370px;
          margin-top: 28px;
          border: 1.5px dashed rgba(46, 229, 157, 0.42);
          border-radius: 24px;
          overflow: hidden;
          display: grid;
          place-items: center;
          background: rgba(46, 229, 157, 0.035);
        }

        .uploadPlaceholder {
          padding: 45px 20px;
          text-align: center;
        }

        .uploadPlaceholderIcon {
          width: 76px;
          height: 76px;
          margin: 0 auto;
          border-radius: 22px;
          display: grid;
          place-items: center;
          background: rgba(46, 229, 157, 0.11);
          font-size: 34px;
        }

        .uploadPlaceholder p {
          color: #87aa98;
        }

        .uploadedImage {
          width: 100%;
          height: 370px;
          object-fit: cover;
        }

        .uploadActions {
          margin-top: 20px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .uploadLabel {
          min-height: 56px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-weight: 800;
        }

        .uploadLabel.primary {
          background: linear-gradient(135deg, #2ee59d, #15b97a);
          color: #062017;
        }

        .uploadLabel.secondary {
          border: 1px solid rgba(255, 255, 255, 0.13);
          background: rgba(255, 255, 255, 0.06);
          color: white;
        }

        .uploadLabel input {
          display: none;
        }

        .analyzeButton {
          width: 100%;
          min-height: 58px;
          margin-top: 14px;
          border: none;
          border-radius: 16px;
          background: #f4fff8;
          color: #092219;
          font-weight: 900;
          cursor: pointer;
        }

        .analyzeButton:disabled {
          opacity: 0.36;
          cursor: not-allowed;
        }
.loadingCard {
  margin-top: 16px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 15px;
  border: 1px solid rgba(46, 229, 157, 0.22);
  border-radius: 16px;
  background: rgba(46, 229, 157, 0.07);
}

.loadingCard strong {
  display: block;
  color: #f4fff8;
}

.loadingCard p {
  margin: 5px 0 0;
  color: #91b5a2;
  font-size: 13px;
  line-height: 1.5;
}

.spinner {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border: 3px solid rgba(46, 229, 157, 0.18);
  border-top-color: #2ee59d;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.errorBox {
          margin-top: 16px;
          padding: 14px 16px;
          border: 1px solid rgba(255, 100, 100, 0.32);
          border-radius: 14px;
          background: rgba(255, 80, 80, 0.09);
          color: #ffb7b7;
          line-height: 1.5;
        }

        .resultLayout {
          margin-top: 28px;
          display: grid;
          grid-template-columns: 0.85fr 1.15fr;
          gap: 22px;
        }

        .resultPhoto {
          width: 100%;
          height: 100%;
          min-height: 430px;
          border-radius: 24px;
          object-fit: cover;
        }

        .resultDetails {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .infoCard {
          padding: 20px;
          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.055);
        }

        .infoCard h2,
        .infoCard h3 {
          margin: 0;
        }

        .infoCard p {
          margin: 10px 0 0;
          color: #9dc0ad;
          line-height: 1.6;
        }

        .confidenceBlock {
  width: 100%;
  margin-top: 14px;
}

.confidenceHeader {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  color: #9dc0ad;
  font-size: 12px;
}

.confidenceHeader strong {
  color: #f4fff8;
}

.confidenceTrack {
  width: 100%;
  height: 8px;
  margin-top: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);
}

.confidenceFill {
  height: 100%;
  border-radius: inherit;
  transition: width 0.5s ease;
}

.confidenceHigh {
  background: #2ee59d;
}

.confidenceMedium {
  background: #f2c94c;
}

.confidenceLow {
  background: #ff6868;
}

        .footer {
          width: min(1120px, calc(100% - 40px));
          margin: 0 auto;
          padding: 30px 0;
          display: flex;
          justify-content: space-between;
          color: #648474;
          font-size: 12px;
        }

        @media (max-width: 850px) {
          .hero,
          .resultLayout {
            grid-template-columns: 1fr;
          }

          .resultPhoto {
            min-height: 280px;
            height: 280px;
          }
        }

        @media (max-width: 560px) {
          .navbar,
          .pageWrapper,
          .footer {
            width: calc(100% - 24px);
          }

          .heroTitle {
            font-size: 49px;
            letter-spacing: -2.8px;
          }

          .uploadActions {
            grid-template-columns: 1fr;
          }

          .appPanel,
          .previewCard {
            padding: 20px;
          }

          .footer {
            flex-direction: column;
            gap: 8px;
          }
        }
      `}</style>

      <nav className="navbar">
  <div className="logo">
    <div className="logoMark">♻️</div>
    RecyVision
  </div>

  <button
    className="languageButton"
    onClick={() => setLanguage(language === "en" ? "mn" : "en")}
  >
    {language === "en" ? "MN Монгол" : "EN English"}
  </button>
</nav>
        <div className="pageWrapper">
          {page === "home" && (
            <section className="hero">
              <div>
                <div className="eyebrow">✦ {language === "en"
  ? "AI-powered waste guidance"
  : "AI-д суурилсан хог ангилалт"}</div>

                <h1 className="heroTitle">
                {language === "en" ? "Waste." : "Хог."}
<br />
{language === "en" ? "Recycle." : "Ангил."}
<br />
{language === "en" ? "Learn." : "Сур."}
                </h1>

                <p className="heroDescription">
  {language === "en"
    ? "RecyVision uses AI to identify waste materials, provide recycling guidance, and help communities make smarter decisions toward a circular future."
    : "RecyVision нь хиймэл оюун ухааныг ашиглан хог хаягдлыг таньж, дахин боловсруулах зөвлөгөө өгч, хүмүүст илүү зөв шийдвэр гаргахад тусална."}
</p>

                <div className="heroActions">
                  <button
                    className="primaryButton"
                    type="button"
                    onClick={() => setPage("scan")}
                  >
                    {language === "en" ? "📷 Scan My Waste" : "📷 Хогоо шинжлэх"}
                  </button>

                  <span className="heroNote">
                    {language === "en"
  ? "Free to use · No account required"
  : "Үнэгүй ашиглах боломжтой · Бүртгэл шаардлагагүй"}
                  </span>
                </div>
              </div>

              <div className="previewCard">
                <div className="previewHeader">
                  <strong>
  {language === "en"
    ? "Waste scan preview"
    : "Шинжилгээний жишээ"}
</strong>
                  <span className="status">
  {language === "en" ? "Ready" : "Бэлэн"}
</span>
                </div>

                <div className="previewImageBox">
                  <div className="scanIcon">🧴</div>
                </div>

                <div className="resultMiniCard">
                  <div>
                    <strong>{language === "en" ? "Plastic bottle" : "Хуванцар сав"}</strong>
                    <p>{language === "en" ? "PET plastic" : "PET хуванцар"} · {language === "en" ? "Category #1" : "Ангилал №1"}</p>
                  </div>

                  <span className="tag">♻ {language === "en" ? "♻ Recyclable" : "♻ Дахин боловсруулах боломжтой"}</span>
                </div>
              </div>
            </section>
          )}

          {page === "scan" && (
           <section className="appPanel">
              <button
  className="backButton"
  type="button"
  onClick={resetApp}
>
  {language === "en" ? "← Back to home" : "← Нүүр хуудас руу буцах"}
</button>

<h1 className="panelTitle">
  {language === "en" ? "Scan your waste" : "Хогоо шинжлэх"}
</h1>

<p className="panelSubtitle">
  {language === "en"
    ? "Upload a clear photo or take one using your camera."
    : "Тод зураг оруулах эсвэл камераар зураг авна уу."}
</p>

              <div className="uploadArea">
                {imageUrl ? (
                  <img
                    className="uploadedImage"
                    src={imageUrl}
                    alt="Selected waste"
                  />
                ) : (
                  <div className="uploadPlaceholder">
  <div className="uploadPlaceholderIcon">📷</div>

  <h3>
    {language === "en" ? "No image selected" : "Зураг сонгоогүй байна"}
  </h3>

  <p>
    {language === "en"
      ? "Choose a clear image with one main waste item."
      : "Нэг гол хог хаягдал тод харагдах зураг сонгоно уу."}
  </p>
</div>
                )}
              </div>

              <div className="uploadActions">
                <label className="uploadLabel primary">
                  🖼 {t.uploadImage}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImage}
                  />
                </label>

                <label className="uploadLabel secondary">
                  📷 {t.takePhoto}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImage}
                  />
                </label>
              </div>

              <button
  className="analyzeButton"
  type="button"
  disabled={!imageBase64 || isAnalyzing}
  onClick={analyzeWaste}
>
  {isAnalyzing ? t.analyzing : `${t.analyzeWaste} →`}
</button>
              {isAnalyzing && (
  <div className="loadingCard">
    <div className="spinner"></div>
    <div>
      <strong>
  {language === "en"
    ? "Gemini AI is analyzing your waste"
    : "Gemini AI таны хогийг шинжилж байна"}
</strong>
      <p>{t.loading}</p>
    </div>
  </div>
)}

              {error && (
  <div className="errorBox">
    {language === "en" ? error : t.failed}
  </div>
)}
            </section>
          )}

          {page === "result" && result && (
           <section
  className={`appPanel ${
    result.category === "Hazardous"
      ? "hazardPanel"
      : result.recyclabilityStatus === "recyclable"
      ? "recyclablePanel"
      : "trashPanel"
  }`}
>


              <div className="panelHeader">
                <div>
                  <button
  className="backButton"
  type="button"
  onClick={() => setPage("scan")}
>
  {language === "en" ? "← Back" : "← Буцах"}
</button>

<h1 className="panelTitle">
  {language === "en" ? "Your waste result" : "Таны хогийн шинжилгээ"}
</h1>

<p className="panelSubtitle">
  {language === "en"
    ? "RecyVision analyzed your image using Gemini AI."
    : "RecyVision таны зургийг Gemini AI ашиглан шинжиллээ."}
</p>
                </div>

                <span className="status">
  {language === "en" ? "Scan complete" : "Шинжилгээ дууслаа"}
</span>
              </div>

              <div className="resultLayout">
                <img
                  className="resultPhoto"
                  src={imageUrl}
                  alt="Scanned waste"
                />

                <div className="resultDetails">
                  <div className="infoCard">
                    <h2>{result.itemName}</h2>

                    <span
  className={`tag ${
    result.category === "Hazardous"
      ? "hazardTag"
      : result.recyclabilityStatus === "recyclable"
? "recyclableTag"
: result.recyclabilityStatus === "partially-recyclable"
? "partialTag"
: "trashTag"
  }`}
>
  {result.category === "Hazardous"
  ? language === "en"
    ? "☣ Hazardous"
    : "☣ Аюултай хог хаягдал"
  : result.recyclabilityStatus === "recyclable"
  ? language === "en"
    ? "♻️ Recyclable"
    : "♻️ Дахин боловсруулах боломжтой"
  : result.recyclabilityStatus === "partially-recyclable"
  ? language === "en"
    ? "🟡 Partially Recyclable"
    : "🟡 Хэсэгчлэн дахин боловсруулах боломжтой"
  : language === "en"
  ? "🗑 Non-Recyclable"
  : "🗑 Дахин боловсруулах боломжгүй"}</span>
                                        <div className="confidenceBlock">
  <div className="confidenceHeader">
    <span>
  {language === "en" ? "AI confidence" : "AI итгэлцлийн түвшин"}
</span>
    <strong>{result.confidence}%</strong>
  </div>

  <div className="confidenceTrack">
    <div
      className={`confidenceFill ${
        result.confidence >= 90
          ? "confidenceHigh"
          : result.confidence >= 70
          ? "confidenceMedium"
          : "confidenceLow"
      }`}
      style={{ width: `${result.confidence}%` }}
    />
  </div>
</div>
<div className="scoreCard">
  <div className="scoreHeader">
    <span>
  ♻️ {language === "en"
    ? "Sustainability Score"
    : "Тогтвортой байдлын үнэлгээ"}
</span>
    <strong>{result.sustainabilityScore}/100</strong>
  </div>

  <div className="scoreBar">
    <div
      className="scoreFill"
      style={{ width: `${result.sustainabilityScore}%` }}
    />
  </div>

  <p className="scoreLabel">
  {result.sustainabilityScore >= 80
    ? language === "en"
      ? "Excellent"
      : "Маш сайн"
    : result.sustainabilityScore >= 60
    ? language === "en"
      ? "Good"
      : "Сайн"
    : result.sustainabilityScore >= 40
    ? language === "en"
      ? "Average"
      : "Дундаж"
    : language === "en"
    ? "Poor"
    : "Муу"}
</p>
</div>
                    <p>
                      {result.material} · {result.category}
                    </p>

                    <p>{result.recyclabilityNote}</p>
                  </div>

                  <div className="infoCard">
                    <h3>
  {language === "en" ? "How to prepare it" : "Хэрхэн бэлтгэх вэ"}
</h3>

                    <ol className="steps">
                      {result.preparationSteps.map((step, index) => (
                        <li key={`${step}-${index}`}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="infoCard">
  <h3>
  {language === "en" ? "Where to take it" : "Хаана хүргэх вэ"}
</h3>

  <p>{result.disposalGuidance}</p>

<button
  className="mapsButton"
  type="button"
  onClick={() => {
    let search = "recycling center";

    switch (result.category) {
      case "Electronic":
        search = "e-waste recycling";
        break;

      case "Hazardous":
        search = "hazardous waste disposal";
        break;

      case "Plastic":
        search = "plastic recycling";
        break;

      case "Glass":
        search = "glass recycling";
        break;

      case "Metal":
        search = "metal recycling";
        break;

      case "Paper":
      case "Cardboard":
        search = "paper cardboard recycling";
        break;

      case "Organic":
        search = "compost organic waste";
        break;

      case "Textile":
        search = "textile clothing recycling";
        break;
    }

    if (!navigator.geolocation) {
      window.open(
        `https://www.google.com/maps/search/${encodeURIComponent(
          `${search} near me`
        )}`,
        "_blank"
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        window.open(
          `https://www.google.com/maps/search/${encodeURIComponent(
            search
          )}/@${latitude},${longitude},13z`,
          "_blank"
        );
      },
      () => {
        window.open(
          `https://www.google.com/maps/search/${encodeURIComponent(
            `${search} near me`
          )}`,
          "_blank"
        );
      }
    );
  }}
>
  {language === "en"
    ? "📍 Find Recycling Locations"
    : "📍 Ойролцоох дахин боловсруулах цэг хайх"}
</button>
</div>
<div className="infoCard impactCard">
  <h3>🌍 {result.environmentalImpact.title}</h3>

  <p>{result.environmentalImpact.description}</p>

  <ul className="impactBenefits">
    {result.environmentalImpact.benefits.map((benefit, index) => (
      <li key={`${benefit}-${index}`}>{benefit}</li>
    ))}
  </ul>
</div>
<div className="infoCard reasoningCard">
  <h3>
  🔍 {language === "en"
    ? "Why AI chose this result"
    : "AI яагаад ийм үр дүн гаргасан бэ"}
</h3>

  <ul className="reasoningList">
    {result.reasoning.map((clue, index) => (
      <li key={`${clue}-${index}`}>{clue}</li>
    ))}
  </ul>
</div>

<button
  className="scanAgainButton"
  type="button"
  onClick={resetApp}
>
  {language === "en"
  ? "🔍 Scan Another Item"
  : "🔍 Өөр зүйл шинжлэх"}
  </button>
                 
                </div>
              </div>
            </section>
          )}
        </div>

        <footer className="footer">
  <span>© 2026 RecyVision · Created by Emujin</span>
  <span>Environmental Sustainability Project</span>
</footer>

</>
);
}
export default App;