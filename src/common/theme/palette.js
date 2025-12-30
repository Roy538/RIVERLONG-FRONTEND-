import { indigo, teal, red, blue } from '@mui/material/colors';

const validatedColor = (color) => (/^#([0-9A-Fa-f]{3}){1,2}$/.test(color) ? color : null);

export default (server, darkMode) => ({
  mode: darkMode ? 'dark' : 'light',
  background: {
    default: darkMode ? '#f4f6f8' : '#f4f6f8',
  },
  primary: {
    main: validatedColor(server?.attributes?.colorPrimary) || (darkMode ? indigo[900] : indigo[800]),
  },
  secondary: {
    main: validatedColor(server?.attributes?.colorSecondary) || (darkMode ? teal[400] : teal[800]),
  },
  neutral: {
    main: '#f4f6f8',
  },
  geometry: {
    main: '#3bb2d0',
  },
    blue:{
        main: validatedColor(server?.attributes?.colorSecondary) || (darkMode ? blue[400] : blue[800]),
    },
    red:{
        main: validatedColor(server?.attributes?.colorSecondary) || (darkMode ? red[400] : red[800]),
    },

});
