import React from "react";
import { Box } from "@mui/material";

import LoginForm from "../components/LoginForm";

const LoginPage = () => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        px: 2,
        background:
          "radial-gradient(1100px 600px at 10% 10%, rgba(252,165,8,0.18), transparent 60%), radial-gradient(900px 500px at 90% 20%, rgba(3,46,66,0.10), transparent 55%), #fbfbfc",
      }}
    >
      <LoginForm />
    </Box>
  );
};

export default LoginPage;

