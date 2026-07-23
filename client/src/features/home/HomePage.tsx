import { useTranslation } from 'react-i18next';

export function HomePage() {
  const { t } = useTranslation();

  return (
    <div>
      <h1>{t('home.title')}</h1>
      <p className="text-muted">{t('home.subtitle')}</p>

      {/* Latest Positions, Most Popular Positions, Tag Cloud and Statistics
          are built out in a later phase once Positions/Likes/Attributes exist. */}
    </div>
  );
}
