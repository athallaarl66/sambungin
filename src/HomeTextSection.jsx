import React from 'react';

export default function HomeTextSection({ section, language }) {
  const text = section[`${language}Text`];
  return <section data-home-block={section.id} className={`home-text home-text--${section.tone}`} style={{ textAlign: section.align }}>
    <div style={{ maxWidth: { narrow: '28rem', normal: '42rem', wide: '72rem' }[section.width], margin: 'auto' }}>
      {text.title && <h2>{text.title}</h2>}
      {text.body && <p>{text.body}</p>}
      {(section.elements || []).map((element) => element.type === 'image'
        ? (element.url && <img key={element.id} data-home-element={element.id} src={element.url} alt={element[`${language}Text`]} style={{ maxWidth: '100%', height: 'auto' }} />)
        : element.type === 'button'
          ? <a key={element.id} data-home-element={element.id} href={element.url || undefined} className="line-link" style={{ display: 'inline-block' }}>{element[`${language}Text`]}</a>
          : <p key={element.id} data-home-element={element.id}>{element[`${language}Text`]}</p>)}
    </div>
  </section>;
}
