import React, { useState } from "react";
import { useLogin, useNotify } from "react-admin";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";

const LoginForm = () => {
  const login = useLogin();
  const notify = useNotify();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    login({ email, password }, "/")
      .catch((error) => {
        notify(error?.message || "Login failed", { type: "error" });
      })
      .finally(() => setIsSubmitting(false));
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        width: "min(420px, 92vw)",
        bgcolor: "background.paper",
        border: "1px solid #E8EAEE",
        borderRadius: 3,
        p: 3,
      }}
    >
      <Stack spacing={2.25}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#0b1726" }}>
            Sign in
          </Typography>
          <Typography variant="body2" sx={{ color: "#5b6776", mt: 0.5 }}>
            Use your admin credentials to continue.
          </Typography>
        </Box>

        <Divider />

        <TextField
          type="email"
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          fullWidth
          autoComplete="email"
          disabled={isSubmitting}
        />
        <TextField
          type={showPassword ? "text" : "password"}
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          fullWidth
          autoComplete="current-password"
          disabled={isSubmitting}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((s) => !s)}
                  onMouseDown={(e) => e.preventDefault()}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          type="submit"
          variant="contained"
          color="secondary"
          disabled={isSubmitting}
          sx={{ height: 48, fontWeight: 800, textTransform: "none" }}
        >
          {isSubmitting ? (
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={18} color="inherit" />
              Signing in…
            </Box>
          ) : (
            "Sign in"
          )}
        </Button>

        <Typography variant="caption" sx={{ color: "#8f8f95" }}>
          By continuing, you agree to your organization’s access policies.
        </Typography>
      </Stack>
    </Box>
  );
};

export default LoginForm;

