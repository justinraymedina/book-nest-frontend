import { useState } from 'react';
import { TextField, Button, Typography, Box, Paper, Alert } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    try {
      await register(name, email, password, confirm);
      navigate('/login');
    } catch (err) {
      const data = err.response?.data;
      const msg = data?.message || data?.errors?.email?.[0] || data?.errors?.password?.[0] || 'Register failed';
      setError(msg);
    }
  };

  return (
    <Box sx={{ maxWidth: 400, mx: 'auto', mt: 8 }}>
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h5" fontWeight={800} gutterBottom>Register</Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>Create your BookNest account</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <form onSubmit={handleSubmit}>
          <TextField fullWidth label="Name" margin="normal" value={name} onChange={(e) => setName(e.target.value)} required />
          <TextField fullWidth label="Email" margin="normal" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <TextField fullWidth label="Password" type="password" margin="normal" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <TextField fullWidth label="Confirm Password" type="password" margin="normal" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, height: 48, background: '#111', borderRadius: 2 }}>Register</Button>
        </form>
        <Typography sx={{ mt: 2, textAlign: 'center' }}>Have account? <Link to="/login">Login</Link></Typography>
      </Paper>
    </Box>
  );
}