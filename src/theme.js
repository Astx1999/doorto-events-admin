import { createTheme } from "@mui/material/styles";

const secondaryMain = "#fca508";
const secondaryColor = "#032e42";
const secondaryHover = "#e69507";
const tableHeaderBg = "#f1f2f4";
const tableOddRowBg = "#f8f8f9";

export const theme = createTheme({
  palette: {
    secondary: {
      main: secondaryMain,
      dark: secondaryHover,
      contrastText: secondaryColor,
    },
  },
  typography: {
    button: {
      textTransform: "none",
      fontWeight: 700,
    },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: "none",
        },
      },
    },
    RaFilterForm: {
      styleOverrides: {
        root: ({ theme }) => ({
          [theme.breakpoints.down("md")]: {
            flexDirection: "column",
            alignItems: "stretch",
            width: "100%",
            gap: "5px",
          },
        }),
      },
    },
    RaFilterFormInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          [theme.breakpoints.down("md")]: {
            width: "100%",
            maxWidth: "100%",
            "& .MuiFormControl-root": {
              width: "100%",
              maxWidth: "100%",
            },
            "& .MuiAutocomplete-root": {
              width: "100%",
              maxWidth: "100%",
            },
          },
        }),
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          "&.Mui-focused": {
            color: secondaryMain,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: secondaryMain,
          },
        },
        notchedOutline: {
          borderWidth: 1,
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        iconOutlined: {
          // keep the dropdown icon consistent on focus as well
          ".Mui-focused &": {
            color: secondaryMain,
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          boxShadow: "none",
        },
        containedSecondary: ({ theme }) => ({
          boxShadow: "none",
          "&:hover": {
            boxShadow: "none",
            backgroundColor: theme.palette.secondary.dark,
          },
          "&.Mui-disabled": {
            boxShadow: "none",
            opacity: 0.6,
          },
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          backgroundColor: tableHeaderBg,
          fontWeight: 700,
        },
      },
    },
    MuiTableBody: {
      styleOverrides: {
        root: {
          "& .MuiTableRow-root:nth-of-type(odd)": {
            backgroundColor: tableOddRowBg,
          },
           "& .MuiTableRow-root": {
            border: "none",
          },
        },
      },
    },
  },
});

