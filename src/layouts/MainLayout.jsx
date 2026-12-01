import { Box, Container } from '@mui/material';
import Header from '../components/Header';

export default function MainLayout({ children }) {
  return (
    <Box sx={{ minHeight: '100vh', background: '#FAF7F2', width: '100%' }}>
      <Header />
      <Container maxWidth={false} disableGutters sx={{ py: 0, px: 0, background: '#FAF7F2', width: '100%' }}>
        {children}
      </Container>
    </Box>
  );
}