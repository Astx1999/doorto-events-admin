import { createTheme } from "@mui/material/styles";

const secondaryMain = "#fca508";
const secondaryColor = "#032e42";
const secondaryHover = "#e69507";
const tableHeaderBg = "#f1f2f4";
const tableOddRowBg = "#f8f8f9";

export const theme = createTheme({
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: "none",
        },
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
        containedSecondary: {
          backgroundColor: secondaryMain,
          color: secondaryColor,
          fontWeight: 700,
          boxShadow: "none",
          "&:hover": {
            backgroundColor: secondaryHover,
            color: secondaryColor,
            boxShadow: "none",
          },
          "&.Mui-disabled": {
            backgroundColor: secondaryMain,
            color: secondaryColor,
            boxShadow: "none",
            opacity: 0.6,
          },
        },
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

