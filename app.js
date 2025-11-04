
const { useState, useEffect, useRef } = React;

function App(){
  const [step, setStep] = useState('login'); // login, otp, list, view
  const [phone, setPhone] = useState('');
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [logoPos, setLogoPos] = useState({x:50,y:50}); // percent
  const logoRef = useRef(null);
  const previewImgRef = useRef(null);

  useEffect(() => {
    // try to load previously "logged in"
    const s = localStorage.getItem('fastor_logged');
    if(s) setStep('list');
  },[]);

  function sendOTP(){
    if(!/^\d{10}$/.test(phone)){ alert('Enter a valid 10-digit mobile number'); return; }
    setStep('otp');
  }

  function verifyOTP(val){
    if(val === '123456'){
      localStorage.setItem('fastor_logged','1');
      setStep('list');
      loadRestaurants();
    } else {
      alert('Wrong OTP — try 123456');
    }
  }

  function loadRestaurants(){
    setLoading(true);
    fetch('/api/restaurants')
      .then(r=>r.json())
      .then(data=> setRestaurants(data))
      .catch(e=> { alert('Failed to load restaurants; see console'); console.error(e); })
      .finally(()=> setLoading(false));
  }

  function openRestaurant(r){
    setSelected(r);
    // center logo
    setLogoPos({x:50,y:50});
    setStep('view');
  }

  // Handle drag to reposition logo (bonus)
  useEffect(() => {
    const logo = logoRef.current;
    const img = previewImgRef.current;
    if(!logo||!img) return;
    let dragging = false;
    let rect;
    function down(e){
      dragging = true;
      rect = img.getBoundingClientRect();
      e.preventDefault();
    }
    function move(e){
      if(!dragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const x = (clientX - rect.left) / rect.width * 100;
      const y = (clientY - rect.top) / rect.height * 100;
      setLogoPos({ x: Math.max(0, Math.min(100,x)), y: Math.max(0, Math.min(100,y)) });
    }
    function up(){ dragging=false; }
    logo.addEventListener('mousedown', down);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    // touch
    logo.addEventListener('touchstart', down);
    window.addEventListener('touchmove', move);
    window.addEventListener('touchend', up);
    return ()=> {
      logo.removeEventListener('mousedown', down);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      logo.removeEventListener('touchstart', down);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
    }
  }, [selected]);

  async function shareImage(){
    // create canvas, draw photo + logo at positioned spot
    const img = previewImgRef.current;
    const logo = document.getElementById('hidden-logo');
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    // draw logo scaled to 20% of width
    const logoSize = canvas.width * 0.22;
    const x = logoPos.x/100 * (canvas.width - logoSize);
    const y = logoPos.y/100 * (canvas.height - logoSize);
    ctx.drawImage(logo, x, y, logoSize, logoSize);
    canvas.toBlob(async (blob)=>{
      try{
        const file = new File([blob],"fastor-share.png",{type:'image/png'});
        if(navigator.canShare && navigator.canShare({files:[file]})){
          await navigator.share({ files:[file], title: selected.name, text: 'Check this place on Fastor' });
        } else {
          // fallback: download
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'fastor-'+selected.id+'.png';
          a.click();
          URL.revokeObjectURL(url);
          alert('Image downloaded. Use device share to send it to apps (or integrate Web Share API on supported browsers).');
        }
      }catch(e){
        console.error(e);
        alert('Share failed — downloaded instead.');
      }
    }, 'image/png');
  }

  return (
    React.createElement('div',{className:'app'},
      React.createElement('div',{className:'header'},
        React.createElement('div',{className:'logo-badge'}, React.createElement('img',{src:'/images/fastor-logo.png', style:{width:40,height:40}})),
        React.createElement('div',null, React.createElement('div',{className:'title'}, 'Fastor — Demo')),
        React.createElement('div',{style:{flex:1}}),
        React.createElement('div',{className:'small'}, 'PWA-ready demo')
      ),
      step === 'login' && React.createElement('div',{className:'container'},
        React.createElement('div',{className:'panel'},
          React.createElement('h3',null,'Welcome back'),
          React.createElement('p',{className:'small'}, 'Enter your mobile number to get OTP'),
          React.createElement('input',{className:'input', placeholder:'Mobile number (10 digits)', value:phone, onChange:e=>setPhone(e.target.value)}),
          React.createElement('div',{style:{height:12}}),
          React.createElement('button',{className:'btn', onClick:sendOTP}, 'Send OTP')
        ),
        React.createElement('div',{className:'panel center'},
          React.createElement('div',null, React.createElement('div',{className:'small'}, 'Preview'), React.createElement('img',{src:'/images/rest1.jpg', className:'preview-img'}))
        )
      ),
      step === 'otp' && React.createElement(OtpScreen, {onVerify:verifyOTP, onBack:()=>setStep('login')}),
      step === 'list' && React.createElement('div',{className:'container'},
        React.createElement('div',{className:'panel'},
          React.createElement('h3',null,'Nearby Restaurants'),
          React.createElement('p',{className:'small'}, 'Data served from a small REST API included in the project'),
          React.createElement('div',{style:{height:12}}),
          React.createElement('div',null,
            React.createElement('button',{className:'btn', onClick:loadRestaurants}, loading ? 'Refreshing...' : 'Refresh')
          ),
          React.createElement('div',{className:'list'}, restaurants.map(r=> React.createElement('div',{key:r.id, className:'card'},
            React.createElement('img',{src:r.image, className:'thumb'}),
            React.createElement('div',{style:{flex:1}},
              React.createElement('div',{style:{fontWeight:700}}, r.name),
              React.createElement('div',{className:'small'}, r.vicinity)
            ),
            React.createElement('div',null, React.createElement('button',{className:'btn', onClick:()=>openRestaurant(r)}, 'Open'))
          )))
        ),
        React.createElement('div',{className:'panel center'},
          React.createElement('div',null, React.createElement('h3',null, 'How it works'), React.createElement('p',{className:'small'}, 'Click a restaurant to open the preview screen where the Fastor logo is superimposed. You can drag the logo to reposition it; use the Share button to share or download the created image.'))
        )
      ),
      step === 'view' && selected && React.createElement('div',null,
        React.createElement('div',{className:'panel'},
          React.createElement('div',{style:{display:'flex', justifyContent:'space-between', alignItems:'center'}},
            React.createElement('div',null, React.createElement('h3',null, selected.name), React.createElement('div',{className:'small'}, selected.vicinity)),
            React.createElement('div',null,
              React.createElement('button',{className:'btn', onClick:()=>setStep('list')}, 'Back'),
              React.createElement('button',{className:'btn share-btn', onClick:shareImage}, 'Share / Download')
            )
          ),
          React.createElement('div',{style:{height:12}}),
          React.createElement('div',{className:'center-stage'},
            React.createElement('img',{ref:previewImgRef, id:'preview-img', src:selected.image, className:'preview-img'}),
            // visible logo overlay
            React.createElement('img',{
              id:'overlay-logo',
              ref:logoRef,
              src:'/images/fastor-logo.png',
              className:'overlay-logo',
              style:{
                width:'120px',
                height:'120px',
                left: logoPos.x + '%',
                top: logoPos.y + '%',
                transform: 'translate(-50%,-50%)',
                cursor: 'grab'
              },
              draggable: false,
              alt:'logo'
            }),
            // hidden logo for canvas composition (ensures drawing from same source)
            React.createElement('img',{id:'hidden-logo', src:'/images/fastor-logo.png', style:{display:'none'}})
          ),
          React.createElement('div',{className:'controls'},
            React.createElement('label',null,'X%:'), React.createElement('input',{className:'input pos-input', value:Math.round(logoPos.x), onChange:e=>setLogoPos({...logoPos, x: Number(e.target.value)})}),
            React.createElement('label',null,'Y%:'), React.createElement('input',{className:'input pos-input', value:Math.round(logoPos.y), onChange:e=>setLogoPos({...logoPos, y: Number(e.target.value)})})
          ),
          React.createElement('div',{className:'footer'}, 'Tip: Drag the logo on the image (desktop or touch) to reposition — this is the bonus feature.')
        )
      )
    )
  );
}

function OtpScreen({onVerify, onBack}){
  const [code, setCode] = useState('');
  return React.createElement('div',{className:'container'},
    React.createElement('div',{className:'panel center'},
      React.createElement('div',null,
        React.createElement('h3',null,'Enter OTP'),
        React.createElement('p',{className:'small'},'Use 123456 to proceed in this demo'),
        React.createElement('input',{className:'input', placeholder:'OTP', value:code, onChange:e=>setCode(e.target.value)}),
        React.createElement('div',{style:{height:8}}),
        React.createElement('div',{style:{display:'flex', gap:8}},
          React.createElement('button',{className:'btn', onClick:()=>onVerify(code)}, 'Verify'),
          React.createElement('button',{className:'input', onClick:onBack}, 'Back')
        )
      )
    ),
    React.createElement('div',{className:'panel center'},
      React.createElement('div',null, React.createElement('h3',null,'Security'), React.createElement('p',{className:'small'}, 'This demo accepts OTP 123456'))
    )
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));
