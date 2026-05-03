import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1E3A5F',
      light: '#2F5080',
      dark: '#153048',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#2874A6',
      light: '#3498DB',
      dark: '#1B5E8F',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F4F6F9',
      paper: '#FFFFFF',
    },
    success: {
      main: '#27AE60',
    },
    warning: {
      main: '#F39C12',
    },
    error: {
      main: '#E74C3C',
    },
    info: {
      main: '#3498DB',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      color: '#1E3A5F',
      marginBottom: '1rem',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 700,
      color: '#1E3A5F',
      marginBottom: '0.875rem',
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 600,
      color: '#1E3A5F',
      marginBottom: '0.75rem',
    },
    h4: {
      fontSize: '1.25rem',
      fontWeight: 600,
      color: '#1E3A5F',
    },
    h5: {
      fontSize: '1rem',
      fontWeight: 600,
      color: '#1E3A5F',
    },
    h6: {
      fontSize: '0.875rem',
      fontWeight: 600,
      color: '#1E3A5F',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
      color: '#2C3E50',
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
      color: '#34495E',
    },
    button: {
      textTransform: 'capitalize',
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '0.5rem',
          padding: '0.6rem 1.5rem',
          fontSize: '0.95rem',
          transition: 'all 0.3s ease',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(30, 58, 95, 0.15)',
          },
        },
        contained: {
          '&:hover': {
            transform: 'translateY(-2px)',
          },
        },
        outlined: {
          borderWidth: '1.5px',
          '&:hover': {
            borderWidth: '1.5px',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '0.75rem',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
          transition: 'all 0.3s ease',
          border: '1px solid rgba(0, 0, 0, 0.05)',
          '&:hover': {
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '0.5rem',
            '&:hover fieldset': {
              borderColor: '#2874A6',
            },
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: '#1E3A5F',
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          color: '#1A1A2E',
          borderBottom: '1px solid #E0E0E0',
          fontSize: '14px',
          padding: '12px 16px'
        },
        head: {
          backgroundColor: '#1E3A5F !important',
          color: '#FFFFFF !important',
          fontWeight: 700,
          fontSize: '13px',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          whiteSpace: 'nowrap'
        }
      }
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: '#F0F4FF'
          },
          '&:nth-of-type(even)': {
            backgroundColor: '#FAFBFF'
          },
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 'none',
          backgroundColor: '#FFFFFF',
          '& .MuiDataGrid-row:hover': {
            backgroundColor: '#F0F4FF'
          }
        },
        columnHeaders: {
          backgroundColor: '#1E3A5F !important',
          color: '#FFFFFF !important',
          fontSize: '13px',
          fontWeight: 700
        },
        columnHeader: {
          backgroundColor: '#1E3A5F !important',
          color: '#FFFFFF !important',
          '&:focus': {
            outline: 'none'
          }
        },
        columnHeaderTitle: {
          color: '#FFFFFF !important',
          fontWeight: 700,
          fontSize: '13px',
          textTransform: 'uppercase'
        },
        columnSeparator: {
          color: 'rgba(255,255,255,0.3) !important'
        },
        sortIcon: {
          color: '#FFFFFF !important'
        },
        menuIconButton: {
          color: '#FFFFFF !important'
        },
        cell: {
          color: '#1A1A2E',
          borderBottom: '1px solid #F0F0F0'
        },
        row: {
          '&:hover': {
            backgroundColor: '#F0F4FF'
          },
          '&.Mui-selected': {
            backgroundColor: '#E8EFF9'
          }
        },
        footerContainer: {
          borderTop: '2px solid #1E3A5F',
          backgroundColor: '#F8F9FA'
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: '0.375rem',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: '0.5rem',
          border: 'none',
        },
      },
    },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 960,
      lg: 1280,
      xl: 1920,
    },
  },
  shape: {
    borderRadius: 8,
  },
});

export default theme;
