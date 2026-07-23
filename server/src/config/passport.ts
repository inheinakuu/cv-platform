import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { env } from './env';
import { findOrCreateOAuthUser } from '../features/auth/auth.service';

if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        callbackURL: '/api/auth/google/callback',
      },
      (_accessToken, _refreshToken, profile, done) => {
        findOrCreateOAuthUser({
          provider: 'GOOGLE',
          providerId: profile.id,
          email: profile.emails?.[0]?.value ?? `${profile.id}@google.oauth`,
          firstName: profile.name?.givenName ?? profile.displayName ?? 'Google',
          lastName: profile.name?.familyName ?? 'User',
          photoUrl: profile.photos?.[0]?.value,
        })
          .then((user) => done(null, user))
          .catch(done);
      },
    ),
  );
}

if (env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
        callbackURL: '/api/auth/github/callback',
      },
      (_accessToken: string, _refreshToken: string, profile: any, done: any) => {
        const [firstName, ...rest] = (profile.displayName ?? profile.username ?? 'GitHub User').split(' ');
        findOrCreateOAuthUser({
          provider: 'GITHUB',
          providerId: profile.id,
          email: profile.emails?.[0]?.value ?? `${profile.id}@github.oauth`,
          firstName: firstName || 'GitHub',
          lastName: rest.join(' ') || 'User',
          photoUrl: profile.photos?.[0]?.value,
        })
          .then((user) => done(null, user))
          .catch(done);
      },
    ),
  );
}

export { passport };
