import React, { useEffect, useState } from "react";
import buildHasuraProvider from "ra-data-hasura";
import { Admin, Resource } from "react-admin";
import { Navigate, useLocation } from "react-router-dom";

import { VisitorCreate, VisitorEdit, VisitorList } from "./pages/visitors";
import LoginPage from "./pages/login";
import authProvider from "./utils/authProvider";
import ScanUserEntry from "./ScanUserEntery";
import QrCodeIcon from "@mui/icons-material/QrCode";
import PersonIcon from "@mui/icons-material/Person";
import CustomLayout from "./components/CustomAppBar/CustomAppBar";
import { theme } from "../../theme";

const AdminPage = () => {
  const [dataProvider, setDataProvider] = useState(null);
  const location = useLocation();

  const accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");
  const isLoginRoute = location.pathname === "/login";
  const shouldRedirectToLogin = !isLoginRoute && !accessToken && !refreshToken;

  // Rebuild when the JWT changes (e.g. after login). A provider built on /login without a token
  // introspects a reduced schema ("Unknown resource visitors"); refreshing fixed it because the
  // new mount ran with a token. Keying on accessToken keeps the introspected resources in sync.
  useEffect(() => {
    let cancelled = false;

    const buildDataProvider = async () => {
      const token = localStorage.getItem("accessToken");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const provider = await buildHasuraProvider(
        {
          clientOptions: { uri: "https://api.armauto.show/v1/graphql", headers },
        },
        {
          aggregateFieldName() {
            return "NO_COUNT";
          },
        }
      );

      if (!cancelled) {
        setDataProvider(() => provider);
      }
    };

    buildDataProvider();

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  if (shouldRedirectToLogin) {
    return <Navigate to="/login" replace />;
  }

  if (!dataProvider) return <p>Loading...</p>;

  const userRole = localStorage.getItem("userRole");
  return (
    <Admin
      dataProvider={dataProvider}
      title="DoorToEvents Admin"
      loginPage={LoginPage}
      authProvider={authProvider}
      layout={CustomLayout}
      theme={theme}
    >
      {userRole === "manager" && (
        <>
          <Resource
            name="visitors"
            list={VisitorList}
            create={VisitorCreate}
            edit={VisitorEdit}
            icon={PersonIcon}
            options={{ label: "Visitors" }}
          />
          <Resource
            name="ticket_qr_scan"
            list={ScanUserEntry}
            icon={QrCodeIcon}
            options={{ label: "Ticket QR Scanner" }}
          />
        </>
      )}
      {userRole === "basic" && (
        <Resource
          name="visitors"
          list={VisitorList}
          create={VisitorCreate}
          edit={VisitorEdit}
          icon={PersonIcon}
          options={{ label: "Attendees" }}
        />
      )}
      {userRole === "ticket_qr_check" && (
        <Resource
          name="ticket_qr_scan"
          list={ScanUserEntry}
          icon={QrCodeIcon}
          options={{ label: "Ticket QR Scanner" }}
        />
      )}
    </Admin>
  );
};

export default AdminPage;

