import React from 'react';

export default function HomeTextSection({ section, language }) {
  const text = section[`${language}Text`];
  return <section className={`home-text home-text--${section.tone}`} style={{ textAlign: section.align }}>
    <div style={{ maxWidth: { narrow: '28rem', normal: '42rem', wide: '72rem' }[section.width], margin: 'auto' }}>
      {text.title && <h2>{text.title}</h2>}
      {text.body && <p>{text.body}</p>}
    </div>
  </section>;
}
