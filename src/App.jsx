import React, { useState } from 'react';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  WifiOff,
  Lock,
  Globe,
  Server,
  Play,
  RefreshCw,
  Power,
  EyeOff,
  AlertTriangle,
  Laptop,
  Tv,
  Radio,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import VideoPlayer from './VideoPlayer.jsx';

const PROTOCOLS = [
  {
    id: 'pptp',
    name: 'PPTP',
    tag: 'Inseguro',
    tagType: 'bad',
    port: 'TCP 1723',
    desc: '128 bits, vulnerable y bloqueado al instante (temario).',
    passesGfwWithoutObf: false,
    passesGfwWithObf: false,
    speedFactor: 0.5,
  },
  {
    id: 'wireguard',
    name: 'WireGuard',
    tag: 'DPI fácil',
    tagType: 'bad',
    port: 'UDP 51820',
    desc: 'Handshake de tamaño fijo: el DPI lo detecta y corta.',
    passesGfwWithoutObf: false,
    passesGfwWithObf: false,
    speedFactor: 0.9,
  },
  {
    id: 'openvpn',
    name: 'OpenVPN',
    tag: 'Viable',
    tagType: 'mid',
    port: 'TCP 443',
    desc: 'OpenSSL + TLS. Bueno en streaming; requiere ofuscación.',
    passesGfwWithoutObf: false,
    passesGfwWithObf: true,
    speedFactor: 0.85,
  },
  {
    id: 'softether',
    name: 'SoftEther',
    tag: 'Óptimo',
    tagType: 'good',
    port: 'HTTPS 443',
    desc: 'AES-256 / RSA-4096. Encapsula en HTTPS; ideal del temario.',
    passesGfwWithoutObf: false,
    passesGfwWithObf: true,
    speedFactor: 1.0,
  },
];

const SERVERS = [
  {
    id: 'jp',
    name: 'Tokio, Japón',
    flag: '🇯🇵',
    distance: '2.100 km',
    ping: 38,
    bandwidth: 44,
    ip: '103.5.140.82',
    region: 'Japón (JP)',
    netflixBlocked: false,
    load: 'Baja (24%)',
    catalog: [
      { title: 'Cyberpunk: Edgerunners', meta: '4K HDR · Catálogo JP', theme: 'cyberpunk' },
      { title: 'El Viaje de Chihiro', meta: '4K · Disponible en JP', theme: 'lanterns' },
      { title: 'Stranger Things', meta: '4K Dolby · Sin cortes', theme: 'retro' },
    ],
    ytVideos: [
      { title: '【4K HDR】Night Walk in Tokyo Shibuya', meta: '4K HDR · 0% buffering', theme: 'cyberpunk', youtubeId: '0nTO4zSEpOs' },
      { title: 'lofi hip hop radio · beats to study', meta: 'En directo · 1080p60', theme: 'lanterns', youtubeId: 'jfKfPfyJRdk' },
      { title: 'COSTA RICA IN 4K 60fps HDR', meta: '4K 60fps · Fluido', theme: 'tech', youtubeId: 'LXb3EKWsInQ' },
    ],
  },
  {
    id: 'hk',
    name: 'Hong Kong',
    flag: '🇭🇰',
    distance: '1.950 km',
    ping: 29,
    bandwidth: 48,
    ip: '45.121.52.19',
    region: 'Hong Kong (HK)',
    netflixBlocked: false,
    load: 'Baja (31%)',
    catalog: [
      { title: 'El Juego del Calamar', meta: '4K HDR · Catálogo HK', theme: 'retro' },
      { title: 'Alice in Borderland', meta: '4K · Arranque instantáneo', theme: 'cyberpunk' },
      { title: 'Arcane', meta: '4K · 48 Mbps estables', theme: 'lanterns' },
    ],
    ytVideos: [
      { title: 'Big Buck Bunny 60fps 4K (Blender)', meta: '4K 60fps · Instantáneo', theme: 'tech', youtubeId: 'aqz-KE-bpKQ' },
      { title: '【4K HDR】Night Walk in Tokyo Shibuya', meta: '4K HDR · Sin cortes', theme: 'cyberpunk', youtubeId: '0nTO4zSEpOs' },
      { title: 'lofi hip hop radio · beats to study', meta: 'En directo · Fluido', theme: 'lanterns', youtubeId: 'jfKfPfyJRdk' },
    ],
  },
  {
    id: 'us-slow',
    name: 'EE. UU. Oeste (Saturado)',
    flag: '🇺🇸',
    distance: '11.000 km',
    ping: 248,
    bandwidth: 5.4,
    ip: '198.51.100.44',
    region: 'Estados Unidos (US)',
    netflixBlocked: false,
    load: 'Alta (94%)',
    catalog: [
      { title: 'The Office (US)', meta: '480p · Buffering constante', theme: 'retro' },
      { title: 'Breaking Bad', meta: '480p · Latencia 248 ms', theme: 'cyberpunk' },
      { title: 'Friends (US)', meta: '360p · Cortes frecuentes', theme: 'lanterns' },
    ],
    ytVideos: [
      { title: 'COSTA RICA IN 4K 60fps HDR', meta: '480p · Cargando...', theme: 'tech', youtubeId: 'LXb3EKWsInQ' },
      { title: 'Big Buck Bunny 60fps 4K (Blender)', meta: '360p · Con pausas', theme: 'cyberpunk', youtubeId: 'aqz-KE-bpKQ' },
      { title: 'lofi hip hop radio · beats to study', meta: 'Bajada automática a 480p', theme: 'retro', youtubeId: 'jfKfPfyJRdk' },
    ],
  },
  {
    id: 'us-blocked',
    name: 'EE. UU. Este (IP conocida)',
    flag: '🇺🇸',
    distance: '11.800 km',
    ping: 265,
    bandwidth: 9.2,
    ip: '185.220.101.7',
    region: 'Estados Unidos (US)',
    netflixBlocked: true,
    load: 'Media (68%)',
    catalog: [],
    ytVideos: [
      { title: 'COSTA RICA IN 4K 60fps HDR', meta: '480p · Ping 265 ms', theme: 'tech', youtubeId: 'LXb3EKWsInQ' },
      { title: 'Big Buck Bunny 60fps 4K (Blender)', meta: '480p · Pausas', theme: 'retro', youtubeId: 'aqz-KE-bpKQ' },
      { title: '【4K HDR】Night Walk in Tokyo Shibuya', meta: '480p · Lento', theme: 'cyberpunk', youtubeId: '0nTO4zSEpOs' },
    ],
  },
];

const SCENES = [
  {
    id: 'act1',
    label: '1. Sin VPN (Bloqueo)',
    cue: 'Integrante 1 (Estudiante en China): Intenta abrir Netflix/YouTube tras los exámenes... ¡el Gran Cortafuegos lo bloquea todo!',
    apply: { vpnOn: false, protocol: 'wireguard', obfuscation: false, server: 'jp' },
  },
  {
    id: 'act2',
    label: '2. WireGuard (DPI)',
    cue: 'Integrante 2 (Protocolos): Si el estudiante usa WireGuard o PPTP, el DPI chino reconoce el handshake y corta la conexión.',
    apply: { vpnOn: true, protocol: 'wireguard', obfuscation: false, server: 'jp' },
  },
  {
    id: 'act3',
    label: '3. SoftEther + Ofuscación',
    cue: 'Integrante 2: Cambiamos a SoftEther (HTTPS 443) + Ofuscación. El tráfico se camufla como web normal y cruza el GFW.',
    apply: { vpnOn: true, protocol: 'softether', obfuscation: true, server: 'us-slow' },
  },
  {
    id: 'act4',
    label: '4. Error EE. UU. (Lag)',
    cue: 'Integrante 3 (Servidores): ¡Ojo! En EE. UU. (~11.000 km) la "longitud de la tubería" dispara el ping a 248 ms y baja a 480p con cortes.',
    apply: { vpnOn: true, protocol: 'softether', obfuscation: true, server: 'us-slow' },
  },
  {
    id: 'act5',
    label: '5. Japón 4K (Éxito)',
    cue: 'Integrante 3 y 4: Cambiamos a Tokio (~2.100 km, IP limpia). Topología Acceso Remoto activa -> ¡4K HDR fluido, misión cumplida!',
    apply: { vpnOn: true, protocol: 'softether', obfuscation: true, server: 'jp' },
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('netflix');
  const [vpnOn, setVpnOn] = useState(false);
  const [protocolId, setProtocolId] = useState('wireguard');
  const [obfuscation, setObfuscation] = useState(false);
  const [serverId, setServerId] = useState('jp');
  const [activeScene, setActiveScene] = useState('act1');
  const [selectedItem, setSelectedItem] = useState(0);
  const [connecting, setConnecting] = useState(false);

  const protocol = PROTOCOLS.find((p) => p.id === protocolId);
  const server = SERVERS.find((s) => s.id === serverId);

  // Determine live network outcome
  let status = 'blocked_gfw'; // blocked_gfw | blocked_dpi | blocked_netflix | streaming_lag | streaming_4k
  if (!vpnOn) {
    status = 'blocked_gfw';
  } else {
    const passesGfw = obfuscation ? protocol.passesGfwWithObf : protocol.passesGfwWithoutObf;
    if (!passesGfw) {
      status = 'blocked_dpi';
    } else if (activeTab === 'netflix' && server.netflixBlocked) {
      status = 'blocked_netflix';
    } else {
      const effectiveBw = +(server.bandwidth * protocol.speedFactor).toFixed(1);
      if (effectiveBw < 15 || server.ping > 150) {
        status = 'streaming_lag';
      } else {
        status = 'streaming_4k';
      }
    }
  }

  const effectiveBw =
    status === 'streaming_4k' || status === 'streaming_lag' || status === 'blocked_netflix'
      ? +(server.bandwidth * protocol.speedFactor).toFixed(1)
      : 0;

  const effectivePing =
    status === 'streaming_4k' || status === 'streaming_lag' || status === 'blocked_netflix'
      ? server.ping
      : null;

  // Trigger a brief realistic handshake transition when changing key settings
  const triggerConnectPulse = () => {
    setConnecting(true);
    setTimeout(() => setConnecting(false), 420);
  };

  const applyScene = (scene) => {
    setActiveScene(scene.id);
    setVpnOn(scene.apply.vpnOn);
    setProtocolId(scene.apply.protocol);
    setObfuscation(scene.apply.obfuscation);
    setServerId(scene.apply.server);
    setSelectedItem(0);
    triggerConnectPulse();
  };

  const mediaList = activeTab === 'netflix' ? server.catalog : server.ytVideos;
  const currentMedia = mediaList[selectedItem] || mediaList[0];

  const isTunnelUp =
    status === 'streaming_4k' || status === 'streaming_lag' || status === 'blocked_netflix';

  return (
    <div className="app-shell">
      {/* Top Performance Control Bar */}
      <header className="stage-bar">
        <div className="brand-pill">
          <div className="seal-badge">网</div>
          <div>
            <div className="brand-title">Caso 6 · Atrapado tras el Cortafuegos</div>
            <div className="brand-sub hanzi">中国 · 防火墙 · 隧道 ◆ Simulador en Directo</div>
          </div>
        </div>

        <div className="scene-pills">
          {SCENES.map((scene) => (
            <button
              key={scene.id}
              className={`scene-btn ${activeScene === scene.id ? 'active' : ''}`}
              onClick={() => applyScene(scene)}
            >
              {scene.label}
            </button>
          ))}
        </div>

        <div className="location-pill mono">
          <span
            className={`dot ${
              status === 'streaming_4k'
                ? 'green'
                : status === 'streaming_lag'
                ? 'amber'
                : 'red'
            }`}
          />
          <span>
            IP pública: {isTunnelUp ? `${server.ip} (${server.flag})` : '218.241.112.9 (🇨🇳)'}
          </span>
        </div>
      </header>

      {/* Main Split: Simulated Browser + VPN Client */}
      <main className="main-grid">
        {/* LEFT: Simulated Browser */}
        <section className="browser-window">
          <div className="browser-chrome">
            <div className="browser-top-row">
              <div className="traffic-lights">
                <span className="tl r" />
                <span className="tl y" />
                <span className="tl g" />
              </div>
              <div className="browser-tabs">
                <button
                  className={`tab-btn ${activeTab === 'netflix' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab('netflix');
                    setSelectedItem(0);
                    triggerConnectPulse();
                  }}
                >
                  <Tv size={14} color="#e50914" />
                  Netflix
                </button>
                <button
                  className={`tab-btn ${activeTab === 'youtube' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab('youtube');
                    setSelectedItem(0);
                    triggerConnectPulse();
                  }}
                >
                  <Play size={14} color="#ff0033" />
                  YouTube
                </button>
              </div>
            </div>

            <div className="url-bar mono">
              <Lock size={13} color={isTunnelUp ? '#10b981' : '#f87171'} />
              <span className="url-text">
                {activeTab === 'netflix'
                  ? 'https://www.netflix.com/browse'
                  : `https://www.youtube.com/watch?v=${currentMedia?.youtubeId || '0nTO4zSEpOs'}`}
              </span>
              <button className="reload-btn" onClick={triggerConnectPulse}>
                <RefreshCw size={12} />
                Recargar
              </button>
            </div>
          </div>

          <div className="browser-viewport">
            {connecting ? (
              <div className="blocked-screen">
                <div className="spinner" style={{ marginBottom: 16 }} />
                <h2>Negociando conexión...</h2>
                <p>
                  {vpnOn
                    ? `Estableciendo túnel ${protocol.name} (${protocol.port})${
                        obfuscation ? ' + capa de ofuscación Stealth' : ''
                      }...`
                    : 'Resolviendo DNS desde red universitaria en Pekín, China...'}
                </p>
              </div>
            ) : status === 'blocked_gfw' ? (
              <div className="blocked-screen">
                <div className="blocked-icon-wrap">
                  <WifiOff size={36} />
                </div>
                <div className="blocked-code mono">ERR_CONNECTION_RESET · BLOQUEO GFW</div>
                <h2>
                  No se puede acceder a {activeTab === 'netflix' ? 'Netflix' : 'YouTube'} desde China
                </h2>
                <p>
                  El Gran Cortafuegos de China (GFW) ha interceptado tu petición directa por
                  envenenamiento DNS, bloqueo de IP y filtrado SNI. Activa la VPN con tu equipo
                  técnico para sortear el bloqueo.
                </p>
                <div className="gfw-log mono">
                  <div>
                    &gt; Origen: <span className="warn">218.241.112.9 (Pekín, China)</span>
                  </div>
                  <div>
                    &gt; Destino: {activeTab === 'netflix' ? 'netflix.com:443' : 'youtube.com:443'}
                  </div>
                  <div>
                    &gt; GFW-DPI: <span className="err">TCP RST INYECTADO · ACCESO DENEGADO</span>
                  </div>
                </div>
              </div>
            ) : status === 'blocked_dpi' ? (
              <div className="blocked-screen">
                <div className="blocked-icon-wrap">
                  <ShieldAlert size={36} />
                </div>
                <div className="blocked-code mono">
                  GFW DPI ALERT · PROTOCOLO {protocol.name.toUpperCase()} DETECTADO
                </div>
                <h2>¡El Gran Cortafuegos ha bloqueado el túnel VPN!</h2>
                <p>
                  {protocol.id === 'pptp'
                    ? 'PPTP está obsoleto, usa cifrado débil de 128 bits y es bloqueado inmediatamente por cualquier cortafuegos moderno.'
                    : protocol.id === 'wireguard'
                    ? 'Aunque WireGuard es rápido, su handshake UDP tiene tamaños fijos que el DPI chino identifica al instante (y en el temario ofrece menor estabilidad en streaming).'
                    : `${protocol.name} en puerto ${protocol.port} es buena base, pero "a pelo" sin ofuscación el DPI sigue reconociendo la firma del túnel. ¡Activa el modo Ofuscación (Stealth)!`}
                </p>
                <div className="gfw-log mono">
                  <div>
                    &gt; Protocolo probado: <span className="warn">{protocol.name} ({protocol.port})</span>
                  </div>
                  <div>
                    &gt; Ofuscación: <span className="err">{obfuscation ? 'ACTIVA (insuficiente para este protocolo)' : 'DESACTIVADA'}</span>
                  </div>
                  <div>
                    &gt; GFW-DPI: <span className="err">FIRMA VPN DETECTADA · TÚNEL CORTADO</span>
                  </div>
                </div>
              </div>
            ) : status === 'blocked_netflix' ? (
              <div className="blocked-screen">
                <div className="blocked-icon-wrap">
                  <AlertTriangle size={36} />
                </div>
                <div className="blocked-code mono">NETFLIX PROXY ERROR · M7111-5059</div>
                <h2>Parece que estás usando una VPN o un proxy</h2>
                <p>
                  Has logrado cruzar el Gran Cortafuegos de China, pero <strong>Netflix</strong> ha
                  detectado que la IP <span className="mono">{server.ip}</span> pertenece a un
                  servidor VPN conocido (mala reputación de IP). Cambia a un servidor con IP limpia
                  como <strong>Tokio</strong> o <strong>Hong Kong</strong>.
                </p>
              </div>
            ) : (
              <div className="streaming-screen">
                <div className="stream-header">
                  <div className={`stream-logo ${activeTab}`}>
                    {activeTab === 'netflix' ? 'NETFLIX' : 'YouTube'}
                  </div>
                  <div className="region-badge">
                    {server.flag} Catálogo {server.region} · IP {server.ip}
                  </div>
                </div>

                {/* Video Player */}
                <VideoPlayer
                  media={currentMedia}
                  isLagging={status === 'streaming_lag'}
                  ping={effectivePing}
                  bandwidth={effectiveBw}
                  serverName={server.name}
                  distance={server.distance}
                  protocolName={protocol.name}
                  activeTab={activeTab}
                />

                {/* Regional Catalog Cards */}
                <div>
                  <div className="section-label">
                    <span>Disponible en {server.region}</span>
                    <span style={{ color: '#98a2b8', fontWeight: 500 }}>Haz clic para cambiar</span>
                  </div>
                  <div className="catalog-row">
                    {mediaList.map((item, idx) => (
                      <div
                        key={item.title}
                        className={`catalog-card ${selectedItem === idx ? 'selected' : ''}`}
                        onClick={() => setSelectedItem(idx)}
                      >
                        <h4>{item.title}</h4>
                        <span>{item.meta}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: DragonShield VPN Client */}
        <aside className="vpn-panel">
          <div className="vpn-header">
            <div className="vpn-title">
              {status === 'streaming_4k' ? (
                <ShieldCheck size={24} color="#10b981" />
              ) : vpnOn ? (
                <ShieldAlert size={24} color="#f59e0b" />
              ) : (
                <Shield size={24} color="#f87171" />
              )}
              <div>
                <h3>DragonShield VPN</h3>
                <span className="hanzi">龙盾 · Acceso Remoto</span>
              </div>
            </div>

            <button
              className={`power-btn ${
                !vpnOn ? 'off' : status === 'streaming_4k' ? 'on' : 'warn'
              }`}
              onClick={() => {
                setVpnOn((v) => !v);
                triggerConnectPulse();
              }}
            >
              <Power size={14} />
              {vpnOn ? 'Desconectar' : 'Conectar VPN'}
            </button>
          </div>

          {/* Step 1: Protocol */}
          <div>
            <div className="section-label">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="seal-mini">优</span> 1. Protocolo VPN
              </span>
              <span className="mono">{protocol.port}</span>
            </div>
            <div className="proto-grid">
              {PROTOCOLS.map((p) => (
                <button
                  key={p.id}
                  className={`proto-card ${protocolId === p.id ? 'selected' : ''}`}
                  onClick={() => {
                    setProtocolId(p.id);
                    if (!vpnOn) setVpnOn(true);
                    triggerConnectPulse();
                  }}
                >
                  <div className="proto-card-top">
                    <span>{p.name}</span>
                    <span className={`proto-tag ${p.tagType}`}>{p.tag}</span>
                  </div>
                  <div className="proto-desc">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 1b: Obfuscation */}
          <div className={`toggle-row ${obfuscation ? 'active' : ''}`}>
            <div className="toggle-info">
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <EyeOff size={14} color={obfuscation ? '#34d399' : '#98a2b8'} />
                Capa de Ofuscación (Stealth / stunnel)
              </strong>
              <span>Camufla el túnel como tráfico HTTPS normal frente al DPI</span>
            </div>
            <button
              className={`switch ${obfuscation ? 'on' : ''}`}
              aria-label="Activar ofuscación"
              onClick={() => {
                setObfuscation((o) => !o);
                if (!vpnOn) setVpnOn(true);
                triggerConnectPulse();
              }}
            />
          </div>

          {/* Step 2: Server Choice */}
          <div>
            <div className="section-label">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="seal-mini">流</span> 2. Elección de Servidor
              </span>
              <span>Cercanía vs. Catálogo</span>
            </div>
            <div className="server-list">
              {SERVERS.map((s) => (
                <button
                  key={s.id}
                  className={`server-btn ${serverId === s.id ? 'selected' : ''}`}
                  onClick={() => {
                    setServerId(s.id);
                    setSelectedItem(0);
                    if (!vpnOn) setVpnOn(true);
                    triggerConnectPulse();
                  }}
                >
                  <div>
                    <div className="server-name">
                      {s.flag} {s.name}
                    </div>
                    <div className="server-meta">
                      {s.distance} · Carga {s.load}
                    </div>
                  </div>
                  <div className="server-metrics mono">
                    <div style={{ color: s.ping < 60 ? '#34d399' : '#fbbf24', fontWeight: 700 }}>
                      {s.ping} ms
                    </div>
                    <div style={{ color: '#98a2b8' }}>{s.bandwidth} Mbps</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Live Metrics */}
          <div className="metrics-grid">
            <div className="metric-box">
              <label>Latencia (Tubería)</label>
              <strong
                className="mono"
                style={{
                  color: !effectivePing
                    ? '#f87171'
                    : effectivePing < 60
                    ? '#34d399'
                    : '#fbbf24',
                }}
              >
                {effectivePing ? `${effectivePing} ms` : 'BLOQ.'}
              </strong>
            </div>
            <div className="metric-box">
              <label>Ancho de banda</label>
              <strong
                className="mono"
                style={{
                  color:
                    effectiveBw >= 15 ? '#34d399' : effectiveBw > 0 ? '#fbbf24' : '#f87171',
                }}
              >
                {effectiveBw > 0 ? `${effectiveBw} Mbps` : '0 Mbps'}
              </strong>
            </div>
            <div className="metric-box">
              <label>Estado DPI</label>
              <strong
                style={{
                  fontSize: 12.5,
                  color: isTunnelUp ? '#34d399' : '#f87171',
                }}
              >
                {isTunnelUp ? 'Evadido ✓' : 'Bloqueado ✕'}
              </strong>
            </div>
          </div>
        </aside>
      </main>

      {/* BOTTOM: Live Animated Topology Bar */}
      <footer className="topology-bar">
        <div className="topology-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="seal-mini">路</span>
            <strong style={{ fontSize: 13, color: '#fdf8ef' }}>
              Topología en Vivo: Acceso Remoto (Cliente-Servidor)
            </strong>
          </div>
          <span className="mono" style={{ fontSize: 11, color: '#98a2b8' }}>
            {isTunnelUp
              ? `Túnel cifrado ${protocol.name} + ofuscación hasta ${server.name} · Luego HTTPS estándar`
              : 'Sin túnel válido · El GFW corta el tráfico antes de salir de China'}
          </span>
        </div>

        <div className="topology-nodes">
          <div className={`topo-node ${isTunnelUp ? 'ok' : 'warn'}`}>
            <Laptop size={20} color="#e3b04b" />
            <div>
              <h4>Estudiante (China)</h4>
              <span>{vpnOn ? `Cliente ${protocol.name}` : 'Sin cliente VPN'}</span>
            </div>
          </div>

          <div className="topo-link">
            <div className={`link-line ${isTunnelUp ? 'encrypted' : 'blocked'}`} />
            <span className="link-label mono">
              {isTunnelUp ? 'Túnel cifrado 443' : 'Interceptado'}
            </span>
          </div>

          <div className={`topo-node ${isTunnelUp ? 'ok' : 'blocked'}`}>
            {isTunnelUp ? (
              <CheckCircle2 size={20} color="#10b981" />
            ) : (
              <XCircle size={20} color="#ef4444" />
            )}
            <div>
              <h4>Internet + GFW (DPI)</h4>
              <span>{isTunnelUp ? 'Parece HTTPS normal' : 'Bloquea conexión'}</span>
            </div>
          </div>

          <div className="topo-link">
            <div className={`link-line ${isTunnelUp ? 'encrypted' : 'blocked'}`} />
            <span className="link-label mono">
              {isTunnelUp ? 'Fin del túnel VPN' : 'Sin ruta'}
            </span>
          </div>

          <div className={`topo-node ${isTunnelUp ? 'ok' : ''}`}>
            <Server size={20} color={isTunnelUp ? '#10b981' : '#64748b'} />
            <div>
              <h4>Servidor VPN ({server.flag})</h4>
              <span>{isTunnelUp ? `IP ${server.ip}` : 'Inalcanzable'}</span>
            </div>
          </div>

          <div className="topo-link">
            <div
              className={`link-line ${
                status === 'streaming_4k' || status === 'streaming_lag'
                  ? 'https'
                  : 'blocked'
              }`}
            />
            <span className="link-label mono">
              {status === 'streaming_4k' || status === 'streaming_lag'
                ? 'HTTPS estándar'
                : status === 'blocked_netflix'
                ? 'IP rechazada'
                : 'Bloqueado'}
            </span>
          </div>

          <div
            className={`topo-node ${
              status === 'streaming_4k'
                ? 'ok'
                : status === 'streaming_lag'
                ? 'warn'
                : 'blocked'
            }`}
          >
            <Globe size={20} color={status === 'streaming_4k' ? '#10b981' : '#f87171'} />
            <div>
              <h4>{activeTab === 'netflix' ? 'Netflix' : 'YouTube'}</h4>
              <span>
                {status === 'streaming_4k'
                  ? '4K HDR fluido'
                  : status === 'streaming_lag'
                  ? '480p con cortes'
                  : 'Bloqueado'}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
