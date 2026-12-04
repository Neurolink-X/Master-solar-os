# Hosted Auth configuration (dashboard change required)
Site URL: https://master-solar-os.vercel.app
Allowed redirects: https://master-solar-os.vercel.app/account and https://master-solar-os.vercel.app/auth/confirm
Apply confirmation.html and recovery.html under Authentication > Email Templates. Subjects: Master Solar | Verify your email; Master Solar | Reset your password. These files are not automatically uploaded to hosted Supabase Auth by Vercel. Keep email confirmation enabled. Test both flows with new links. Custom SMTP and verified sender are needed to change the sender identity.