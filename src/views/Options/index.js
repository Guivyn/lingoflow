import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  HashRouter,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Rules from "./Rules";
import Setting from "./Setting";
import Layout from "./Layout";
import { SettingProvider } from "../../hooks/Setting";
import ThemeProvider from "../../hooks/Theme";
import { AlertProvider } from "../../hooks/Alert";
import { ConfirmProvider } from "../../hooks/Confirm";
import Tranbox from "./Tranbox";
import SubtitleSetting from "./Subtitle";
import StylesSetting from "./StylesSetting";
import Providers from "./Providers";
import Showcase from "../Showcase";
import About from "./About";
import Onboarding from "./Onboarding";
import { STOKEY_ONBOARDING } from "../../config";
import { storage } from "../../libs/storage";
import Loading from "../../hooks/Loading";
import "../../ui/theme/variables.css";

function OptionsRoutes() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    storage
      .getObj(STOKEY_ONBOARDING)
      .then((onboarding) => {
        if (!active) return;
        if (
          onboarding?.status === "pending" &&
          location.pathname !== "/onboarding"
        ) {
          navigate("/onboarding", { replace: true });
        }
        setIsReady(true);
      })
      .catch(() => {
        if (active) setIsReady(true);
      });
    return () => {
      active = false;
    };
    // Route state is read once when Options first opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isReady) return <Loading />;

  return (
    <Routes>
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/" element={<Layout />}>
        <Route index element={<Setting />} />
        <Route path="rules" element={<Rules />} />
        <Route path="styles" element={<StylesSetting />} />
        <Route path="tranbox" element={<Tranbox />} />
        <Route path="subtitle" element={<SubtitleSetting />} />
        <Route path="apis" element={<Navigate to="/providers" replace />} />
        <Route path="providers" element={<Providers />} />
        <Route path="data" element={<Setting section="data" />} />
        <Route path="shortcuts" element={<Setting section="shortcuts" />} />
        <Route path="about" element={<About />} />
        {process.env.NODE_ENV === "development" && (
          <Route path="showcase" element={<Showcase />} />
        )}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

/**
 * 选项设置中心 (Options) 根入口组件
 */
export default function Options() {
  return (
    <SettingProvider context="options">
      <ThemeProvider>
        <AlertProvider>
          <ConfirmProvider>
            <HashRouter>
              <OptionsRoutes />
            </HashRouter>
          </ConfirmProvider>
        </AlertProvider>
      </ThemeProvider>
    </SettingProvider>
  );
}
