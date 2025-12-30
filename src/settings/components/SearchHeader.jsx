import { TextField, useTheme, useMediaQuery,InputAdornment } from '@mui/material';
import { makeStyles } from 'tss-react/mui';
import { useTranslation } from '../../common/components/LocalizationProvider';
import SearchIcon from '@mui/icons-material/Search';

export const filterByKeyword = (keyword) => (item) => !keyword || JSON.stringify(item).toLowerCase().includes(keyword.toLowerCase());

const useStyles = makeStyles()((theme) => ({
  header: {
    position: '',
    left: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    maxWidth: '80%',
      marginBottom: -14,
    padding: theme.spacing(3, 2, 2),
  },
}));

const SearchHeader = ({ value, onChange, placeholder = 'Search', keyword, setKeyword }) => {
  const theme = useTheme();
  const { classes } = useStyles();
  // const t = useTranslation();

  // const phone = useMediaQuery(theme.breakpoints.down('sm'));

  // Prefer new props (value/onChange); fallback to legacy (keyword/setKeyword)
  const inputValue = value !== undefined ? value : (keyword ?? '');
  const handleChange = onChange
    ? onChange
    : (setKeyword ? (next) => setKeyword(next) : undefined);

  return (
    <div className={classes.header}>
      <TextField
        variant="outlined"
        placeholder={placeholder}
        value={inputValue}
        onChange={(e) => handleChange && handleChange(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="action" />
            </InputAdornment>
          ),
        }}
        fullWidth
      />
    </div>
  )
};

export default SearchHeader;
