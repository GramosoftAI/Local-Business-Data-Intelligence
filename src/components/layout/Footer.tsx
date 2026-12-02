import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  SiClaude,
  SiPerplexity,
  SiGooglegemini,
  // SiMistralai,
} from "react-icons/si";
import {
  FaInstagram,
  FaXTwitter,
  FaFacebook,
  FaTiktok,
  FaLinkedin,
  FaYoutube,
} from "react-icons/fa6";
import { ROUTE, SOCIAL_LINKS } from "../../routes/const";

const OpenAIIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.8956zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z" />
  </svg>
);

const CopilotIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    fillRule="evenodd"
    className={className}
    aria-hidden="true"
  >
    <path d="M16.295 5.29l-0.242 0.986h-2.32c-1.721 0-3.22 1.197-3.638 2.902l-2.101 8.593H3.798c-2.44 0-4.229-2.342-3.637-4.761l2.106-8.612c0.557-2.274 2.556-3.87 4.85-3.87h5.54c2.44 0 4.23 2.343 3.638 4.761" />
    <path d="M7.752 18.758l0.242-0.986h2.321c1.72 0 3.22-1.197 3.637-2.903l2.102-8.593h4.196c2.439 0 4.228 2.343 3.637 4.762l-2.107 8.611c-0.556 2.274-2.555 3.87-4.85 3.87h-5.54c-2.44 0-4.229-2.342-3.638-4.761" />
  </svg>
);

const GrokIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg
    viewBox="0 0 512 492"
    fill="currentColor"
    fillRule="evenodd"
    clipRule="evenodd"
    className={className}
    aria-hidden="true"
  >
    <path d="M197.76 315.52l170.197-125.803c8.342-6.186 20.267-3.776 24.256 5.803 20.907 50.539 11.563 111.253-30.08 152.939-41.621 41.685-99.562 50.816-152.512 29.994l-57.834 26.816c82.965 56.768 183.701 42.731 246.656-20.33 49.941-50.006 65.408-118.166 50.944-179.627l.128.149c-20.971-90.282 5.162-126.378 58.666-200.17 1.28-1.75 2.56-3.499 3.819-5.291l-70.421 70.507v-.214l-243.883 245.27m-35.072 30.528c-59.563-56.96-49.28-145.088 1.515-195.926 37.568-37.61 99.136-52.97 152.874-30.4l57.707-26.666a166.554 166.554 0 00-39.019-21.334 191.467 191.467 0 00-208.042 41.942c-54.038 54.101-71.04 137.301-41.856 208.298 21.802 53.056-13.931 90.582-49.92 128.47C23.104 463.915 10.304 477.333 0 491.541l162.56-145.386" />
  </svg>
);

// const DeepSeekIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
//   <svg
//     viewBox="0 0 24 24"
//     fill="currentColor"
//     fillRule="evenodd"
//     className={className}
//     aria-hidden="true"
//   >
//     <path d="M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z" />
//   </svg>
// );

const CHATGPT_SUMMARY_URL =
  "https://chatgpt.com/?q=Explain%20GcrawlAI%20based%20on%20the%20information%20available%20on%20https%3A%2F%2Fgcrawlai.com%2F.%20Include%20its%20product%20overview%2C%20features%20and%20capabilities%2C%20web%20scraping%20and%20crawling%20APIs%2C%20data%20extraction%20solutions%2C%20JavaScript%20rendering%2C%20proxy%20rotation%2C%20batch%20scraping%2C%20extractors%2C%20Python%20SDK%2C%20open-source%20and%20self-hosting%20options%2C%20pricing%2C%20target%20audiences%2C%20use%20cases%2C%20AI%20agent%20and%20RAG%20pipeline%20integrations%2C%20and%20key%20benefits.%20Also%20cover%20its%20products%2C%20documentation%2C%20technologies%2C%20competitive%20advantages%2C%20competitors%2C%20and%20role%20in%20the%20AI-ready%20web%20data%20ecosystem.%20Explain%20how%20GcrawlAI%20helps%20developers%20and%20businesses%20collect%2C%20process%2C%20and%20transform%20website%20content%20into%20structured%20data.%20Present%20the%20information%20in%20a%20clear%2C%20well-organized%20summary%20using%20verified%20information%20from%20the%20official%20website%20and%20reliable%20sources.%20Do%20not%20invent%20features%2C%20clients%2C%20statistics%2C%20or%20unsupported%20claims.";

const PERPLEXITY_SUMMARY_URL =
  "https://www.perplexity.ai/search?q=Explain%20GcrawlAI%20based%20on%20the%20information%20available%20on%20https%3A%2F%2Fgcrawlai.com%2F.%20Include%20its%20product%20overview%2C%20features%20and%20capabilities%2C%20web%20scraping%20and%20crawling%20APIs%2C%20data%20extraction%20solutions%2C%20JavaScript%20rendering%2C%20proxy%20rotation%2C%20batch%20scraping%2C%20extractors%2C%20Python%20SDK%2C%20open-source%20and%20self-hosting%20options%2C%20pricing%2C%20target%20audiences%2C%20use%20cases%2C%20AI%20agent%20and%20RAG%20pipeline%20integrations%2C%20and%20key%20benefits.%20Also%20cover%20its%20products%2C%20documentation%2C%20technologies%2C%20competitive%20advantages%2C%20competitors%2C%20and%20role%20in%20the%20AI-ready%20web%20data%20ecosystem.%20Explain%20how%20GcrawlAI%20helps%20developers%20and%20businesses%20collect%2C%20process%2C%20and%20transform%20website%20content%20into%20structured%20data.%20Present%20the%20information%20in%20a%20clear%2C%20well-organized%20summary%20using%20verified%20information%20from%20the%20official%20website%20and%20reliable%20sources.%20Do%20not%20invent%20features%2C%20clients%2C%20statistics%2C%20or%20unsupported%20claims.";

const CLAUDE_SUMMARY_URL =
  "https://claude.ai/new?q=Explain%20GcrawlAI%20based%20on%20the%20information%20available%20on%20https%3A%2F%2Fgcrawlai.com%2F.%20Include%20its%20product%20overview%2C%20features%20and%20capabilities%2C%20web%20scraping%20and%20crawling%20APIs%2C%20data%20extraction%20solutions%2C%20JavaScript%20rendering%2C%20proxy%20rotation%2C%20batch%20scraping%2C%20extractors%2C%20Python%20SDK%2C%20open-source%20and%20self-hosting%20options%2C%20pricing%2C%20target%20audiences%2C%20use%20cases%2C%20AI%20agent%20and%20RAG%20pipeline%20integrations%2C%20and%20key%20benefits.%20Also%20cover%20its%20products%2C%20documentation%2C%20technologies%2C%20competitive%20advantages%2C%20competitors%2C%20and%20role%20in%20the%20AI-ready%20web%20data%20ecosystem.%20Explain%20how%20GcrawlAI%20helps%20developers%20and%20businesses%20collect%2C%20process%2C%20and%20transform%20website%20content%20into%20structured%20data.%20Present%20the%20information%20in%20a%20clear%2C%20well-organized%20summary%20using%20verified%20information%20from%20the%20official%20website%20and%20reliable%20sources.%20Do%20not%20invent%20features%2C%20clients%2C%20statistics%2C%20or%20unsupported%20claims.";

const COPILOT_SUMMARY_URL =
  "https://www.bing.com/copilotsearch?q=Explain%20GcrawlAI%20based%20on%20the%20information%20available%20on%20https%3A%2F%2Fgcrawlai.com%2F.%20Include%20its%20product%20overview%2C%20features%20and%20capabilities%2C%20web%20scraping%20and%20crawling%20APIs%2C%20data%20extraction%20solutions%2C%20JavaScript%20rendering%2C%20proxy%20rotation%2C%20batch%20scraping%2C%20extractors%2C%20Python%20SDK%2C%20open-source%20and%20self-hosting%20options%2C%20pricing%2C%20target%20audiences%2C%20use%20cases%2C%20AI%20agent%20and%20RAG%20pipeline%20integrations%2C%20and%20key%20benefits.%20Also%20cover%20its%20products%2C%20documentation%2C%20technologies%2C%20competitive%20advantages%2C%20competitors%2C%20and%20role%20in%20the%20AI-ready%20web%20data%20ecosystem.%20Explain%20how%20GcrawlAI%20helps%20developers%20and%20businesses%20collect%2C%20process%2C%20and%20transform%20website%20content%20into%20structured%20data.%20Present%20the%20information%20in%20a%20clear%2C%20well-organized%20summary%20using%20verified%20information%20from%20the%20official%20website%20and%20reliable%20sources.%20Do%20not%20invent%20features%2C%20clients%2C%20statistics%2C%20or%20unsupported%20claims.";

const GOOGLE_GEMINI_SUMMARY_URL =
  "https://www.google.com/search?udm=50&q=Explain%20GcrawlAI%20based%20on%20the%20information%20available%20on%20https%3A%2F%2Fgcrawlai.com%2F.%20Include%20its%20product%20overview%2C%20features%20and%20capabilities%2C%20web%20scraping%20and%20crawling%20APIs%2C%20data%20extraction%20solutions%2C%20JavaScript%20rendering%2C%20proxy%20rotation%2C%20batch%20scraping%2C%20extractors%2C%20Python%20SDK%2C%20open-source%20and%20self-hosting%20options%2C%20pricing%2C%20target%20audiences%2C%20use%20cases%2C%20AI%20agent%20and%20RAG%20pipeline%20integrations%2C%20and%20key%20benefits.%20Also%20cover%20its%20products%2C%20documentation%2C%20technologies%2C%20competitive%20advantages%2C%20competitors%2C%20and%20role%20in%20the%20AI-ready%20web%20data%20ecosystem.%20Explain%20how%20GcrawlAI%20helps%20developers%20and%20businesses%20collect%2C%20process%2C%20and%20transform%20website%20content%20into%20structured%20data.%20Present%20the%20information%20in%20a%20clear%2C%20well-organized%20summary%20using%20verified%20information%20from%20the%20official%20website%20and%20reliable%20sources.%20Do%20not%20invent%20features%2C%20clients%2C%20statistics%2C%20or%20unsupported%20claims.";

const GROK_SUMMARY_URL =
  "https://x.com/i/grok?text=Explain%20GcrawlAI%20based%20on%20the%20information%20available%20on%20https%3A%2F%2Fgcrawlai.com%2F.%20Include%20its%20product%20overview%2C%20features%20and%20capabilities%2C%20web%20scraping%20and%20crawling%20APIs%2C%20data%20extraction%20solutions%2C%20JavaScript%20rendering%2C%20proxy%20rotation%2C%20batch%20scraping%2C%20extractors%2C%20Python%20SDK%2C%20open-source%20and%20self-hosting%20options%2C%20pricing%2C%20target%20audiences%2C%20use%20cases%2C%20AI%20agent%20and%20RAG%20pipeline%20integrations%2C%20and%20key%20benefits.%20Also%20cover%20its%20products%2C%20documentation%2C%20technologies%2C%20competitive%20advantages%2C%20competitors%2C%20and%20role%20in%20the%20AI-ready%20web%20data%20ecosystem.%20Explain%20how%20GcrawlAI%20helps%20developers%20and%20businesses%20collect%2C%20process%2C%20and%20transform%20website%20content%20into%20structured%20data.%20Present%20the%20information%20in%20a%20clear%2C%20well-organized%20summary%20using%20verified%20information%20from%20the%20official%20website%20and%20reliable%20sources.%20Do%20not%20invent%20features%2C%20clients%2C%20statistics%2C%20or%20unsupported%20claims.";

// const DEEPSEEK_SUMMARY_URL =
//   "https://chat.deepseek.com/?q=Explain%20GcrawlAI%20based%20on%20the%20information%20available%20on%20https%3A%2F%2Fgcrawlai.com%2F.%20Include%20its%20product%20overview%2C%20features%20and%20capabilities%2C%20web%20scraping%20and%20crawling%20APIs%2C%20data%20extraction%20solutions%2C%20JavaScript%20rendering%2C%20proxy%20rotation%2C%20batch%20scraping%2C%20extractors%2C%20Python%20SDK%2C%20open-source%20and%20self-hosting%20options%2C%20pricing%2C%20target%20audiences%2C%20use%20cases%2C%20AI%20agent%20and%20RAG%20pipeline%20integrations%2C%20and%20key%20benefits.%20Also%20cover%20its%20products%2C%20documentation%2C%20technologies%2C%20competitive%20advantages%2C%20competitors%2C%20and%20role%20in%20the%20AI-ready%20web%20data%20ecosystem.%20Explain%20how%20GcrawlAI%20helps%20developers%20and%20businesses%20collect%2C%20process%2C%20and%20transform%20website%20content%20into%20structured%20data.%20Present%20the%20information%20in%20a%20clear%2C%20well-organized%20summary%20using%20verified%20information%20from%20the%20official%20website%20and%20reliable%20sources.%20Do%20not%20invent%20features%2C%20clients%2C%20statistics%2C%20or%20unsupported%20claims.";

// const MISTRAL_SUMMARY_URL =
//   "https://chat.mistral.ai/chat?q=Explain%20GcrawlAI%20based%20on%20the%20information%20available%20on%20https%3A%2F%2Fgcrawlai.com%2F.%20Include%20its%20product%20overview%2C%20features%20and%20capabilities%2C%20web%20scraping%20and%20crawling%20APIs%2C%20data%20extraction%20solutions%2C%20JavaScript%20rendering%2C%20proxy%20rotation%2C%20batch%20scraping%2C%20extractors%2C%20Python%20SDK%2C%20open-source%20and%20self-hosting%20options%2C%20pricing%2C%20target%20audiences%2C%20use%20cases%2C%20AI%20agent%20and%20RAG%20pipeline%20integrations%2C%20and%20key%20benefits.%20Also%20cover%20its%20products%2C%20documentation%2C%20technologies%2C%20competitive%20advantages%2C%20competitors%2C%20and%20role%20in%20the%20AI-ready%20web%20data%20ecosystem.%20Explain%20how%20GcrawlAI%20helps%20developers%20and%20businesses%20collect%2C%20process%2C%20and%20transform%20website%20content%20into%20structured%20data.%20Present%20the%20information%20in%20a%20clear%2C%20well-organized%20summary%20using%20verified%20information%20from%20the%20official%20website%20and%20reliable%20sources.%20Do%20not%20invent%20features%2C%20clients%2C%20statistics%2C%20or%20unsupported%20claims.";

const AI_SUMMARY_LINKS = [
  {
    name: "ChatGPT",
    icon: OpenAIIcon,
    href: CHATGPT_SUMMARY_URL,
  },
  {
    name: "Perplexity",
    icon: SiPerplexity,
    href: PERPLEXITY_SUMMARY_URL,
  },
  {
    name: "Claude",
    icon: SiClaude,
    href: CLAUDE_SUMMARY_URL,
  },
  {
    name: "Copilot",
    icon: CopilotIcon,
    href: COPILOT_SUMMARY_URL,
  },
  {
    name: "Gemini",
    icon: SiGooglegemini,
    href: GOOGLE_GEMINI_SUMMARY_URL,
  },
  {
    name: "Grok",
    icon: GrokIcon,
    href: GROK_SUMMARY_URL,
  },
  // {
  //   name: "DeepSeek",
  //   icon: DeepSeekIcon,
  //   href: DEEPSEEK_SUMMARY_URL,
  // },
  // {
  //   name: "Mistral",
  //   icon: SiMistralai,
  //   href: MISTRAL_SUMMARY_URL,
  // },
];

const SOCIAL_MEDIA_LINKS = [
  {
    name: "Instagram",
    icon: FaInstagram,
    href: SOCIAL_LINKS.INSTAGRAM,
    colorHover: "hover:text-[#E4405F]",
  },
  {
    name: "X (Twitter)",
    icon: FaXTwitter,
    href: SOCIAL_LINKS.X,
    colorHover: "hover:text-[var(--text-primary)]",
  },
  {
    name: "Facebook",
    icon: FaFacebook,
    href: SOCIAL_LINKS.FACEBOOK,
    colorHover: "hover:text-[#1877F2]",
  },
  {
    name: "TikTok",
    icon: FaTiktok,
    href: SOCIAL_LINKS.TIKTOK,
    colorHover: "hover:text-[#00F2FE]",
  },
  {
    name: "LinkedIn",
    icon: FaLinkedin,
    href: SOCIAL_LINKS.LINKEDIN,
    colorHover: "hover:text-[#0A66C2]",
  },
  {
    name: "YouTube",
    icon: FaYoutube,
    href: SOCIAL_LINKS.YOUTUBE,
    colorHover: "hover:text-[#FF0000]",
  },
];

const REVIEW_BADGES = [
  {
    name: "G2",
    href: "https://www.g2.com/contributor/gcrawlai-review-collection-fea5f0d6-47d1-4068-a71e-9cb7d935d33e",
    image: "/badges/g2-badge.png",
    alt: "Review GcrawlAI on G2",
  },
  {
    name: "GetApp",
    href: "https://www.getapp.com/all-software/a/gcrawlai",
    image: "/badges/getapp-badge.png",
    alt: "GcrawlAI Reviews on GetApp 4.7",
  },
  {
    name: "Capterra",
    href: "https://www.capterra.com/p/10278886/Gcrawlai/",
    image: "/badges/capterra-badge.webp",
    alt: "GcrawlAI on Capterra 4.6",
  },
  {
    name: "Software Advice",
    href: "https://www.softwareadvice.com/product/786060-Gcrawlai/",
    image: "/badges/software-advice-badge.png",
    alt: "GcrawlAI on Software Advice 4.5",
  },
  {
    name: "Trustpilot",
    href: "https://www.trustpilot.com/review/gcrawlai.com",
    image: "/badges/trustpilot-badge.svg",
    alt: "GcrawlAI on Trustpilot",
  },
  {
    name: "StartupBase",
    href: "https://startupbase.io/products/gcrawlai?utm_source=startupbase&utm_medium=badge&utm_campaign=launch-badge-light",
    image: "/badges/launched-on-sb.svg",
    alt: "Launched on StartupBase",
  },
];

const FooterLink = ({
  label,
  href,
  to,
  onClick,
  target,
}: {
  label: string;
  href?: string;
  to?: string;
  onClick?: () => void;
  target?: string;
}) => {
  const rawHref = href || to || "#";
  const finalHref =
    rawHref.startsWith("/") &&
    rawHref !== ROUTE.GOOGLE_PLACES &&
    rawHref !== ROUTE.GOOGLE_PLACES_INTELLIGENCE
      ? `https://gcrawlai.com${rawHref}`
      : rawHref;
  return (
    <div>
      <a
        href={finalHref}
        onClick={(e) => {
          if (onClick && !target) {
            e.preventDefault();
            onClick();
          }
        }}
        target={target}
        rel={target === "_blank" ? "noopener noreferrer" : undefined}
        className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors cursor-pointer inline-block"
      >
        {label}
      </a>
    </div>
  );
};

export default function Footer({ compact = false }: { compact?: boolean }) {
  const routerNavigate = useNavigate();
  const navigate = (to: string, options?: any) => {
    if (to === ROUTE.GOOGLE_PLACES || to === ROUTE.GOOGLE_PLACES_INTELLIGENCE) {
      routerNavigate("/", options);
      return;
    }
    if (to.startsWith("http://") || to.startsWith("https://")) {
      window.location.href = to;
      return;
    }
    window.location.href = `https://gcrawlai.com${to.startsWith("/") ? to : `/${to}`}`;
  };

  useEffect(() => {
    // If TrustBox bootstrap is loaded, initialize any unparsed TrustBoxes
    const initTrustpilot = () => {
      if (typeof window !== "undefined" && (window as any).Trustpilot) {
        try {
          const el = document.getElementById("trustbox-widget");
          if (el) {
            (window as any).Trustpilot.loadFromElement(el);
          }
        } catch {
          /* ignore fallback */
        }
      }
    };

    initTrustpilot();
    const timer = setTimeout(initTrustpilot, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <footer
      className={`w-full max-w-full bg-[var(--bg-page)] border-t border-[var(--border-color)] ${
        compact ? "px-4 py-8 flex flex-col gap-6" : "px-4 sm:px-6 lg:px-8 py-10 lg:py-16 flex flex-col gap-8 sm:gap-10"
      } overflow-x-hidden min-w-0`}
    >
      {/* Top Section: Links Grid */}
      <div
        className={`max-w-7xl mx-auto w-full grid ${
          compact ? "grid-cols-1 sm:grid-cols-2 gap-6" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 sm:gap-8"
        }`}
      >
        {/* Column 1: Products */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Products
          </h4>
          <div className="flex flex-col gap-2.5">
            <FooterLink label="Scrape API" href={ROUTE.SCRAPE} onClick={() => navigate(ROUTE.SCRAPE, { state: { tab: "scrape" } })} />
            <FooterLink label="Crawl API" href={ROUTE.CRAWL} onClick={() => navigate(ROUTE.CRAWL, { state: { tab: "crawl" } })} />
            <FooterLink label="Map API" href={ROUTE.MAP} onClick={() => navigate(ROUTE.MAP, { state: { tab: "map" } })} />
            <FooterLink label="Batch API" href={ROUTE.BATCH} onClick={() => navigate(ROUTE.BATCH, { state: { tab: "batch" } })} />
            <FooterLink label="Screenshot API" href={ROUTE.SCREENSHOT} onClick={() => navigate(ROUTE.SCREENSHOT, { state: { tab: "screenshot" } })} />
            <FooterLink label="Search API" href={ROUTE.SEARCH} onClick={() => navigate(ROUTE.SEARCH, { state: { tab: "search" } })} />
            <FooterLink label="Offline Bundle (ZIP)" href={ROUTE.OFFLINE_BUNDLE_PAGE} onClick={() => navigate(ROUTE.OFFLINE_BUNDLE_PAGE, { state: { tab: "offline-bundle" } })} />
            <FooterLink label="Extractors" href={ROUTE.AUTO_ROBOTS} onClick={() => navigate(ROUTE.AUTO_ROBOTS)} />
            <FooterLink label="Flight Price Intelligence" href={ROUTE.FLIGHT_PRICE_INTELLIGENCE} onClick={() => navigate(ROUTE.FLIGHT_PRICE_INTELLIGENCE)} />
            <FooterLink label="Interactive Playground" href={ROUTE.PLAYGROUND} onClick={() => navigate(ROUTE.PLAYGROUND, { state: { tab: "scrape" } })} />
            <FooterLink label="API Documentation" href={ROUTE.DOCS} onClick={() => navigate(ROUTE.DOCS)} />
            <FooterLink label="Pricing Plans" href={ROUTE.PRICING} onClick={() => navigate(ROUTE.PRICING)} />
            <FooterLink label="Product Changelog" href={ROUTE.CHANGELOG} onClick={() => navigate(ROUTE.CHANGELOG, { state: { tab: "changelog" } })} />
          </div>
        </div>

         <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Tools
          </h4>
          <div className="flex flex-col gap-2.5">
            <FooterLink label="Free Proxy List" href={ROUTE.FREE_PROXY_LIST} onClick={() => navigate(ROUTE.FREE_PROXY_LIST)} />
            <FooterLink label="Domain Checker" href={ROUTE.DOMAIN_CHECKER} onClick={() => navigate(ROUTE.DOMAIN_CHECKER)} />
            <FooterLink label="UULE Generator" href={ROUTE.UULE_GENERATOR} onClick={() => navigate(ROUTE.UULE_GENERATOR)} />
          </div>
        </div>

        {/* Column 2: Use cases */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Use Cases
          </h4>
          <div className="flex flex-col gap-2.5">
            <FooterLink label="AI Training Data & RAG" href={ROUTE.AI_TRAINING} onClick={() => navigate(ROUTE.AI_TRAINING)} />
            <FooterLink label="Deep Research for AI Agents" href={ROUTE.DEEPRESEARCH} onClick={() => navigate(ROUTE.DEEPRESEARCH)} />
            <FooterLink label="Lead Enrichment" href={ROUTE.LEAD_ENRICHMENT} onClick={() => navigate(ROUTE.LEAD_ENRICHMENT)} />
            <FooterLink label="Customer Onboarding Automation" href={ROUTE.ONBOARDING} onClick={() => navigate(ROUTE.ONBOARDING)} />
            <FooterLink label="Smarter AI Chat" href={ROUTE.SMARTERAI_CHAT} onClick={() => navigate(ROUTE.SMARTERAI_CHAT)} />
          </div>
        </div>

        {/* Column 3: Compare */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Compare & Alternatives
          </h4>
          <div className="flex flex-col gap-2.5">
            <FooterLink label="GcrawlAI vs Firecrawl" href={ROUTE.GCRAWLAI_VS_FIRECRAWL} onClick={() => navigate(ROUTE.GCRAWLAI_VS_FIRECRAWL)} />
            <FooterLink label="GcrawlAI vs ScrapingBee" href={ROUTE.GCRAWLAI_VS_SCRAPINGBEE} onClick={() => navigate(ROUTE.GCRAWLAI_VS_SCRAPINGBEE)} />
            <FooterLink label="GcrawlAI vs ScrapFly" href={ROUTE.GCRAWLAI_VS_SCRAPFLY} onClick={() => navigate(ROUTE.GCRAWLAI_VS_SCRAPFLY)} />
            <FooterLink label="GcrawlAI vs ScrapeGraphAI" href={ROUTE.GCRAWLAI_VS_SCRAPEGRAPHAI} onClick={() => navigate(ROUTE.GCRAWLAI_VS_SCRAPEGRAPHAI)} />
            <FooterLink label="GcrawlAI vs Anakin.ai" href={ROUTE.GCRAWLAI_VS_ANAKIN} onClick={() => navigate(ROUTE.GCRAWLAI_VS_ANAKIN)} />
            <FooterLink label="Firecrawl Alternatives" href={ROUTE.FIRECRAL_ALTERATIVES} onClick={() => navigate(ROUTE.FIRECRAL_ALTERATIVES)} />
            <FooterLink label="ScrapingBee Alternatives" href={ROUTE.SCRAPINGBEE_ALTERNATIVES} onClick={() => navigate(ROUTE.SCRAPINGBEE_ALTERNATIVES)} />
          </div>
        </div>

        {/* Column 4: Guides */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Guides & Tutorials
          </h4>
          <div className="flex flex-col gap-2.5">
            <FooterLink label="Web Scraping with Python" href={ROUTE.GUIDE_SCRAPING_WITH_PYTHON} onClick={() => navigate(ROUTE.GUIDE_SCRAPING_WITH_PYTHON)}/>
            <FooterLink label="Web Scraping for RAG" href={ROUTE.GUIDE_SCRAPING_FOR_RAG} onClick={() => navigate(ROUTE.GUIDE_SCRAPING_FOR_RAG)} />
            <FooterLink label="Bypass Anti-Bot Guide" href={ROUTE.GUIDE_BYPASS_ANTI_BOT_GUIDE} onClick={() => navigate(ROUTE.GUIDE_BYPASS_ANTI_BOT_GUIDE)}/>
            <FooterLink label="Scraping vs Crawling" href={ROUTE.GUIDE_SCRAPING_VS_CRAWLING} onClick={() => navigate(ROUTE.GUIDE_SCRAPING_VS_CRAWLING)} />
            <FooterLink label="Web Scraping Glossary" href={ROUTE.GUIDE_SCRAPING_GLOSSARY} onClick={() => navigate(ROUTE.GUIDE_SCRAPING_GLOSSARY)} />
            <FooterLink label="Documentation Guide" href={ROUTE.GUIDE_DOCUMENTATION} onClick={() => navigate(ROUTE.GUIDE_DOCUMENTATION)} />
          </div>
        </div>

        {/* Column 5: Company */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Company & Contact
          </h4>
          <div className="flex flex-col gap-2.5">
            <FooterLink label="About Gramosoft" href="https://gramosoft.tech/" target="_blank" />
            <FooterLink label="Engineering Blog" href="https://blog.gcrawlai.com/" target="_blank" />
            <FooterLink label="Contact Support" href={ROUTE.CONTACT} onClick={() => navigate(ROUTE.CONTACT)} />
            <FooterLink label="Share Feedback" href={ROUTE.FEEDBACK} onClick={() => navigate(ROUTE.FEEDBACK)} />
            <FooterLink label="Custom Data Requests" href={ROUTE.CUSTOM_REQUEST} onClick={() => navigate(ROUTE.CUSTOM_REQUEST)} />
            <FooterLink label="GdoczAI Platform" href="https://gdoczai.com/" target="_blank" />
          </div>
        </div>
      </div>

      {/* AI Summary & Social Channels Section */}
      <div className="max-w-7xl mx-auto w-full pt-6 border-t border-[var(--border-color)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* AI Summary */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              AI Summary
            </h4>
            <div className="flex items-center gap-4 sm:gap-5 text-[var(--text-secondary)]">
              {AI_SUMMARY_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target={item.href !== "#" ? "_blank" : undefined}
                  rel={item.href !== "#" ? "noopener noreferrer" : undefined}
                  title={item.name}
                  aria-label={`Ask ${item.name} for AI Summary`}
                  className="text-[var(--text-secondary)] hover:text-[var(--primary)] hover:scale-110 transition-all duration-200 cursor-pointer inline-flex items-center justify-center p-1 rounded-lg hover:bg-[var(--pill-bg)]"
                  onClick={(e) => {
                    if (item.href === "#") {
                      e.preventDefault();
                    }
                  }}
                >
                  <item.icon className="w-5 h-5 sm:w-5.5 sm:h-5.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Social Channels */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Follow GcrawlAI
            </h4>
            <div className="flex items-center gap-3 sm:gap-4 text-[var(--text-secondary)]">
              {SOCIAL_MEDIA_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={item.name}
                  aria-label={`Follow GcrawlAI on ${item.name}`}
                  className={`text-[var(--text-secondary)] ${item.colorHover} hover:scale-110 transition-all duration-200 cursor-pointer inline-flex items-center justify-center p-1.5 rounded-lg hover:bg-[var(--pill-bg)]`}
                >
                  <item.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legal Section */}
      <div className="max-w-7xl mx-auto w-full pt-4">
        <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Legal & Compliance
          </h4>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <FooterLink label="Terms of Service" href={ROUTE.TERMS} onClick={() => navigate(ROUTE.TERMS)} />
            <FooterLink label="Privacy Policy" href={ROUTE.PRIVACY} onClick={() => navigate(ROUTE.PRIVACY)} />
            <FooterLink label="Extension Privacy" href={ROUTE.EXTENSION_PRIVACY} onClick={() => navigate(ROUTE.EXTENSION_PRIVACY)} />
            <FooterLink label="Contact Us" href={ROUTE.CONTACT} onClick={() => navigate(ROUTE.CONTACT)} />
          </div>
        </div>
      </div>

      {/* Interactive Continuous Marquee Ticker (Center between Legal & Copyright) */}
      <div className="max-w-7xl mx-auto w-full py-4 border-t border-[var(--border-color)]/60">
        <div className="relative overflow-hidden w-full py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] group">
          <div
            className="flex items-center gap-6 sm:gap-8 w-max animate-marquee hover:[animation-play-state:paused] group-hover:[animation-play-state:paused]"
            style={{ animationDuration: "28s" }}
          >
            {[...REVIEW_BADGES, ...REVIEW_BADGES].map((badge, idx) => (
              <a
                key={`${badge.name}-${idx}`}
                href={badge.href}
                target="_blank"
                rel="noopener noreferrer"
                title={`Visit ${badge.name}`}
                aria-label={badge.alt}
                className="shrink-0 h-[58px] sm:h-[66px] px-5 sm:px-6 py-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--primary)] hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer"
              >
                <img
                  src={badge.image}
                  alt={badge.alt}
                  className="h-full w-auto max-h-[44px] sm:max-h-[50px] object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="max-w-7xl mx-auto w-full pt-6 border-t border-[var(--border-color)]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              © 2026{" "}
              <a
                href="https://gramosoft.tech/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--primary)] underline transition-colors"
              >
                Gramosoft Private Limited
              </a>
              . All rights reserved.
            </p>
            <p className="text-xs text-[var(--text-secondary)] opacity-80">
              GcrawlAI is an open-source web scraping API that converts websites into structured, LLM-ready data.
            </p>
            <div className="flex items-center gap-2 pt-0.5 text-xs text-[var(--text-secondary)]">
              <a
                href="https://gcrawlai.com/llms.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--primary)] transition-colors hover:underline"
              >
                LLM
              </a>
              <span className="opacity-40">|</span>
              <a
                href="https://gcrawlai.com/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--primary)] transition-colors hover:underline"
              >
                Sitemap
              </a>
            </div>
          </div>
          
        </div>
      </div>
    </footer>
  );
}
