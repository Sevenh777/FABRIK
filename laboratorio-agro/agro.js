import {christmasSnow,seasonalSky,createSnowView} from './snow-agro-001.js?v=001';
import {holidayLayout,createHoliday} from './natal-001.js?v=001';
import {createHolidayVisual,addHolidayMecaDecoration} from './natal-model-001.js?v=001';
import {MECA,createMecaDrive,mecaFits,mecaAt} from './meca-001.js?v=003';
import {createMeca} from './meca-model-001.js?v=007';
import {MECA_SAW,sawContact} from './meca-saw-001.js?v=001';
import {MECA_GRIP,createMecaArms,closestGrip,nearestSegmentPoint} from './meca-grip-001.js?v=003';
import {SET7_NAMES} from './set7-identity-001.js?v=002';
import {recoveryPose} from './vehicle-recovery-001.js?v=001';
import {AGRO_PERFORMANCE_KEY,AGRO_PERFORMANCE,performanceMode,createFrameGate} from './agro-performance-001.js?v=001';
import {BACKHOE,BACKHOE_PARK,backhoeState,backhoeCommand,rearTransport,localToMap,backhoeGround,backhoeTerrainPassable,backhoeFits,protectBackhoe} from './backhoe-001.js?v=006';
import {createBackhoe} from './backhoe-model-001.js?v=008';
import {makeHeavyGround,HEAVY_GROUND,logTop,rubbleTop} from './heavy-ground-001.js?v=005';
import {bindMapTouch,gestureDelta} from './map-touch-001.js?v=001';
import {collectSoil} from './soil-contact-001.js?v=005';
import {GARAGE_SIZE,GARAGE_IDS,validGarage,garageContains,locateGarage,createGarage} from './garage-001.js?v=002';
import {createGarageModel} from './garage-model-001.js?v=002';
import {UTV} from './utv-001.js?v=002';
import {createUTV} from './utv-model-001.js?v=003';
import {createTowCable,hitchPoint,MAX_TOW_REACH,towReach} from './sandbox-tow-001.js?v=001';
import {createSandboxFleet} from './sandbox-fleet-001.js?v=005';
import {courseBounds,createCourseGround,savedCourse} from './sandbox-course-001.js?v=001';
import {structureParts} from './sandbox-demolition-001.js?v=002';
import {createSandboxSurfaces} from './sandbox-surfaces-001.js?v=001';
import {createSandboxDemolition} from './sandbox-demolition-001.js?v=002';
import {createMachineGround} from './sandbox-machine-ground-001.js?v=003';
import {createSandboxBed,createSandboxHydrology} from './sandbox-hydrology-001.js?v=001';
import {createMapIrrigation} from './irrigation-map-001.js?v=002';
import {chooseRiverTrial,createRiverTrial,inRiverTrial,overlapsRiverTrial} from './river-trial-001.js?v=002';
import {createRiverTrialVisual,createRiverMapVisual} from './river-trial-visual-001.js?v=002';
import {EXCAVATOR,DIG,PARK,excavatorArm,driveArm,stepExcavatorArm,excavatorTip,excavatorEdge,excavatorContactGap,excavatorGroundStep,excavatorDig,excavatorGround,excavatorFits,excavatorTerrainPassable,createExcavatorDrive,excavatorArmCommands,excavatorLevers,excavatorControlPrefs} from './excavator-001.js?v=014';
import {bindTrackSlider} from './excavator-slider-001.js?v=001';
import {createBatExcavator} from './excavator-model-001.js?v=012';
import {GRADER,graderFits,graderGround,gradePass} from './grader-001.js?v=008';
import {createMotorGrader} from './grader-model-001.js?v=007';
import {coopRequest,openCoopLobby,createCoopPeer} from './coop-client-001.js?v=001';
import {createTrailBike} from './trail-bike-model-001.js?v=004';
import {createTrailBikeDrive,trailBikeClear} from './trail-bike-drive-001.js?v=001';
import {findVehicleExit,vehicleCovers,vehicleDistance,nearbyBoardable,VEHICLE_BODY} from './vehicle-exit-001.js?v=010';
import {createWeather} from './weather-agro-001.js?v=002';
import {createWeatherView} from './weather-view-agro-001.js?v=002';
import * as T from 'three';
import {createSandboxRoads} from './sandbox-roads-001.js?v=001';
import {createSandboxTrees} from './sandbox-trees-001.js?v=008';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createEnvironment,updateVegetationWind,makeWoodDeposit,setSeasonalSnowCover} from './environment-agro.js?v=019';
import {chooseLoaderStand,loaderAtStand} from './earthworks-001.js?v=001';
import {createGranularEarth,CAPACITY as EARTH_CAPACITY,BACKHOE_CAPACITY,MAX_GRAINS} from './granular-earth-001.js?v=015';
import {makeGranularView} from './granular-visual-001.js?v=004';
import {createAgriculture,plotRect,harvestTankCapacity} from './agriculture-001.js?v=019';
import {createAgroLogistics,LOGISTICS,LOGISTICS_ITEMS,PROCESSING,isProcessor,isStorage,receivingSilo,turnOrigins,BUILD_COST,buildCost} from './agro-logistics-001.js?v=006';
import {createLogisticsVisual} from './agro-logistics-visual-001.js?v=006';
import {planBeltRoute} from '../laboratorio-3d/belt-route-001.js';
import {CROPS as LOGISTICS_CROPS} from './crop-stages-001.js?v=003';
import {createAgricultureVisual} from './agriculture-visual-001.js?v=011';
import {chooseFarmDock} from './agriculture-drive-001.js?v=002';
import {createAgroCombine} from './combine-model-001.js?v=006';
import {unloadAvailability} from './combine-unload-001.js?v=006';
import {createCombineDrive,createFieldTractorDrive} from './combine-drive-001.js?v=010';
import {bindAgroFullscreen} from './fullscreen-001.js?v=001';
import {vehicleAxes,driverRightAngle,driverLookShift} from './vehicle-controls-001.js?v=002';
import {bindVehicleTouch,createPedalTransmission} from './wheel-input-001.js?v=002';
import {FIELD_LOOKUP,SOIL_PHASES,WHEAT_PHASES,cropName,stockText} from './crop-stages-001.js?v=003';
import {canTractorOccupy,canCombineCross,canPlaneCrossGround} from './tractor-collision-001.js?v=003';
import {bindWalkStick,walkKeyAxes} from './walk-stick-001.js?v=001';
import {createAgroTractor} from './tractor-model-001.js?v=010';
import {createTractorDrive} from './tractor-drive-001.js?v=005';
import {createAgroWorld,AGRO_SAVE_KEY as LAB_SAVE_KEY} from './agro-world.js?v=003';

import {createFarmHelpers,routeHelper,CROPS,MACHINES,HELPER_LABELS} from './farm-helpers-001.js?v=009';

import {createAgroPlane} from './agro-plane-model-001.js?v=003';
import {airstripAvailable,findAirstrip,onAirstrip,restorePlane,planeSnapshot,requestPlaneTakeoff,requestPlaneLanding,canRecoverPlane,recoverPlane,stepAgroPlane,canApplyFertilizer,sprayCells} from './plane-flight-001.js?v=003';

import {MILL_TRIAL,createMillTrial,chooseTrialStops,findMillSpot} from './mill-trial-001.js?v=007';
import {addTrialMarker,addTrialMill} from './mill-trial-visual-001.js?v=002';

import {createShopOrders} from './shop-orders-001.js?v=001';
import {TRUCK_GOODS,createHaul,canHaulAt,haulRoadGuide,HAUL_LIMIT} from './truck-haul-001.js?v=009';
import {createFlourContract,FLOUR_GOAL,flourNextStep} from './flour-contract-001.js?v=001';
import {createAgroTruck} from './agro-truck-model-001.js?v=008';
import {placeRoadMud,createMudTraction,mudStatusText,roadMudAt} from './road-mud-001.js?v=002';
import {RAPTOR,raptorKmh,raptorCameraSpeed,raptorCourse,raptorTerrain,restoreRaptor,createRaptorDrive} from './ranger-raptor-001.js?v=007';
import {createRangerRaptor,addRaptorRocks,addRaptorYard} from './ranger-raptor-model-001.js?v=008';
import {createRaptorDirt} from './raptor-dirt-001.js?v=001';
import {createRaptorRouteVisual} from './raptor-route-visual-001.js?v=001';
import {planRaptorRoute,routeProgress,drawRaptorScreen} from './raptor-navigation-001.js?v=003';
import {findRaptorCircuit,circuitAt,circuitToWorld,raptorLoopRunup,raptorLoopGate,raptorLoopDeck} from './raptor-circuit-001.js?v=004';
import {addRaptorCircuit,raptorSteelDeck} from './raptor-circuit-visual-001.js?v=005';
import {RAPTOR_DEAL,createRaptorDeal,raptorDisplaySpot} from './raptor-unlock-001.js?v=001';
import {addRoadMud} from './road-mud-visual-001.js?v=002';

import {IMPLEMENTS,findImplementYard,restoreImplementYard,createFarmImplements,implementContains} from './farm-implements-001.js?v=005';
import {createAutoHitch,hitchMatch} from './auto-hitch-001.js?v=001';
import {createFarmImplementModels} from './farm-implement-models-001.js?v=002';
import {createImplementHelper} from './implement-helper-001.js?v=003';
import {createCompactHaul,compactClear,CART_LIMIT,trailerAfterMove,parkedTrailerBehind,trailerReceiveStatus,trailerOccupies,findCompactStart,grain} from './compact-tractor-001.js?v=009';
import {createCompactRig} from './compact-tractor-model-001.js?v=007';

import {createCampaign,campaignSites,handJob,campaignLesson,FIRST_TRACTOR_PRICE,FIRST_COMBINE_PRICE,FLOUR_UNIT_PRICE,MILL_BATCH,FIRST_ORDER_FLOUR,FIRST_ORDER_BONUS,CAMP_CHAINS,RAW_PRICES,CAREER_ORDERS,campGoods,campProcessable,CAMP_FLEET} from './campaign-001.js?v=017';

import {ARRIVAL_SECONDS,ARRIVAL_CAP,chooseHome,doorCenter,freshArrival,houseBlocks,houseFloor,insideHouse,localPoint,muralPoint,worldPoint,introKit,introTarget} from './campaign-arrival-001.js?v=005';
import {makeArrivalScene,makeCampaignHome} from './campaign-home-model-001.js?v=006';
import {addCampaignCounter,makeHandTools,addCampaignPress} from './campaign-visual-001.js?v=003';

let weather,weatherView,snowView,snowActive=false,snowDateCheck=-Infinity,exitNotice='',exitNoticeUntil=0;
let campArrival=null,campHome=null,campFilm=null,campTime=0,campHomeVisual=null,campKit=introKit(null),careerHint=null,campTractorTaught=false;
// O novo modo Carreira possui save próprio; links antigos continuam no Sandbox.
const gameMode=new URLSearchParams(location.search).get('modo')==='carreira'?'campanha':'sandbox';
const isCampaign=gameMode==='campanha',isCoop=gameMode==='coop',isSandbox=gameMode==='sandbox',isWaterMap=gameMode==='rios'||isSandbox;
let coopClock=0,coopRoom=null,coopState=null,coopPeer=null,coopBusy=false,coopNext=0,coopNote='',coopNoteUntil=0,coopToolMotion=0;

let garageSite=null,garage=null,garageModel=null,garageDestroyed=false,garageTransit=false;
const campAux={};let aux=null,bikeLoading=false;
const bikeRecover=()=>el('bikeRecover');
const campOwned=id=>!isCampaign||campaign?.owns(id)===true;
const ownsRaptor=()=>isCampaign?campOwned('raptor'):raptorDeal?.owned;
let campaign,campSites,campWalker,campMarker,campDisplay,campVisit=null,handActive=false,handCell=-1,campCrank=0,campBatch=null,campPress=null,campRefresh=0,handTools,handMotion=0,handShown=null;
const el=id=>document.getElementById(id),hint=el('hint'),panel=el('panel'),panelBody=el('panelBody');
const quickMenu=el('quickMenu');
function setQuickMenu(open){
 if(open&&buildType)endLogisticsBuild();
 if(open)document.body.dataset.menuOpen='true';else delete document.body.dataset.menuOpen;
 uiText(el('quickMenuLabel'),open?'Fechar':'Menu');if(open)syncMenu();
 quickMenu.setAttribute('aria-expanded',String(!!open));if(open&&walk)el('boardVehicle').hidden=true;
}
// Resumo lido do estado real sempre que o menu abre; nada aqui é persistido.
function syncMenu(){
 el('farmLinks').hidden=isCoop||mode!=='walk'||campArrival==='house';
 if(isCoop||mode!=='map'||!farm)return;
 const s=isCampaign?campaign.state():millTrial.state(),sum=o=>Object.values(o??{}).reduce((n,v)=>n+v,0);
 uiText(el('menuCash'),trialMoney(s.cash));uiText(el('menuFields'),String(farm.list().length));
 uiText(el('menuStock'),sum(farm.baggedCrops())+s.flour+sum(s.goods)+' un.');
 uiText(el('orderInfo'),isCampaign?campaignGoal().title:flourContract.active?'Entregue farinha na loja':shopOrders?.active?orderLine():flourContract.accepted?'Escolha um pedido da loja':'Entregue farinha e receba pelo pedido');
}
function toggleQuickMenu(){setQuickMenu(document.body.dataset.menuOpen!=='true');}
const op=el('operate'),implement=el('implement'),unload=el('unload');
const walkingTouch=bindWalkStick(el('walkStick'),el('walkStickKnob'));
const drivingTouch=bindVehicleTouch({wheel:el('driveWheel'),pedal:el('drivePedal'),track:el('pedalTrack'),readout:el('pedalReadout'),brake:el('raptorBrakePedal'),brakeTrack:el('raptorBrakeTrack'),brakeReadout:el('raptorBrakeReadout')});
const raptorPedals=createPedalTransmission();
const planeControls=el('planeControls'),planeCamera=el('planeCamera'),planeAssist=el('planeAssist'),planeSpray=el('planeSpray'),planeSwap=el('planeSwap');
const flightDirection=bindWalkStick(el('planeDirection'),el('planeDirection').querySelector('span'));
const flightAltitude=bindWalkStick(el('planeAltitude'),el('planeAltitude').querySelector('span'));
const flightKeys=new Set(),flightCodes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyQ','KeyE','Space','KeyL','KeyC','Escape']);
let airstrip=null,planeState=null,planeMesh=null,planeView=null,planeNotice=0,planeFertTime=0,planeChanged=0,planeCells=0,planeInvert=false,planeSpraying=false,planeSprayLast=null;
const planeEye=new T.Vector3(),planeAim=new T.Vector3(),planeOffset=new T.Vector3();
const uiText=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
// Aviso pontual sobre o mapa. Status contínuo (ajudantes, contadores) usa só uiText(hint,…).
let noticeUntil=0;
function hideNotice(){noticeUntil=0;el('mapNotice').hidden=true;}
function announce(text,action=null,sticky=false){
 uiText(hint,text);if(mode!=='map')return;
 uiText(el('mapNoticeText'),text);
 const go=el('mapNoticeAction');go.hidden=!action;if(action){uiText(go,action[0]);go.onclick=()=>{hideNotice();action[1]();};}
 noticeUntil=sticky?Infinity:last+(action?14000:7000);el('mapNotice').hidden=false;
}
const button=(text,click)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=click;return b;};
const defaultHint=isCampaign?'Siga Meu objetivo ou caminhe pela fazenda. Toque num campo para ver detalhes.':'Quer cultivar sem dirigir? Abra Ajudantes. Toque no campo para ver mais opções.';
let scene,camera,renderer,orbit,env,visual,world,farm,map,starterId,preview,helpers,helperCombine=null,helperDock=null,helperDirty=false;
let combinePark=null,routeDraft=null,routeMark=null;
let logistics,logisticsView,buildType=null,buildMove=null,buildDir=0,buildFlip=false,buildStart=null,buildPoints=[],buildPlan=null;
const loaderHitch=el('loaderHitch'),scoopButton=el('scoop'),guidanceEarth=el('guidanceEarth');
const EXC_CONTROL_KEY="fabrik.agro.excavator.controls.v1";
let excPrefs=excavatorControlPrefs(null);try{excPrefs=excavatorControlPrefs(JSON.parse(localStorage.getItem(EXC_CONTROL_KEY)));}catch{}
const excTrackKeys=new Set(),excTrackLeft=bindTrackSlider(el('excTrackLeft')),excTrackRight=bindTrackSlider(el('excTrackRight'));
function resetExcInputs(){excLeft.reset();excRight.reset();excTrackLeft.reset();excTrackRight.reset();excTrackKeys.clear();}
const excLeft=bindWalkStick(el('excLeft'),el('excLeftKnob')),excRight=bindWalkStick(el('excRight'),el('excRightKnob')),excCenter=new T.Vector3(),excMotion={x:0,y:0,z:0};
const mecaLeft=bindWalkStick(el('mecaLeft'),el('mecaLeftKnob')),mecaRight=bindWalkStick(el('mecaRight'),el('mecaRightKnob'));
const earthJoystick=el('earthJoystick'),loaderTouch=bindWalkStick(el('loaderStick'),el('loaderKnob')),loaderKeys=new Set();
const worksButtons=[loaderHitch,scoopButton,guidanceEarth,earthJoystick];
let sandboxTrees,sandboxRoads,sandboxSurfaces,sandboxCourseGround=()=>0,roadPaintTimer=0,sandboxFieldPatch=null,sandboxHandMode='plow';
const towing=createTowCable();let towLine=null,towBlocked=false;
let machineGround=null,demolition=null,fleetDamage=null,runwayRemoved=false;
let holiday=null,holidayVisual=null,holidayBadge=null;
let earth,granules,heavyGround,riverTrial,riverTrialVisual,irrigation,loaderDigCredit=0,meshTimer=0,sceneryTimer=0,sceneryPatch=null,baseAgroBlock=()=>false,raptorTerrainRevision=-1;
const lip=new T.Vector3(),loaderEdgeA=Array.from({length:10},()=>new T.Vector3()),loaderEdgeB=Array.from({length:10},()=>new T.Vector3());
let mode='map',walk=null,drive=null,tractor=null,tractorPose=null,tractorDrive=null,tractorCam=null,previousView=null,marking=false,corner=null,draft=null,inspectId=null;
const AGRO_SAVE_KEY=isCampaign?LAB_SAVE_KEY+'.career':isSandbox?LAB_SAVE_KEY+'.sandbox':isWaterMap?LAB_SAVE_KEY+'.rios':LAB_SAVE_KEY;
const AGRO_PREVIOUS_KEY=AGRO_SAVE_KEY+'.previous';
let activeRun=null,restarting=false,saveLocked=false,timeCarry=0,auto=0,last=0,lookDrag=null;
const keys=new Map(),frustum=new T.Frustum(),vp=new T.Matrix4();
const pointer=new T.Vector2(),groundPlane=new T.Plane(new T.Vector3(0,1,0),0),ray=new T.Raycaster(),hit=new T.Vector3();
const walkAim=new T.Vector3(),walkLook=new T.Vector3(),focus=new T.Vector3();
const cameraVehicleQ=new T.Quaternion();
const tractorCamera=el('tractorCamera'),eyes=new T.Vector3(),cameraTarget=new T.Vector3(),offset=new T.Vector3(),front=new T.Vector3(),worldUp=new T.Vector3(0,1,0);
const isFieldTractor=()=>!!drive&&drive.tool!=='harvest';
const isTruck=()=>mode==='truck',isRaptor=()=>mode==='raptor';
let raptorDeal,raptorDrive,raptorMesh,raptorLand,utvLand,bikeLand,raptorYard,raptorTrail,raptorNotice=0,raptorPulse=0,raptorNav=null,raptorCircuit=null,raptorLights=false,raptorReplan=0,raptorRouteVisual,raptorDirt;
const raptorTraction=el('raptorTraction'),raptorDestination=el('raptorDestination'),raptorRecover=el('raptorRecover');
let useRigidRaptor=new URLSearchParams(location.search).get('fisica')!=='classica',loadingRaptor=false,circuitVisual;

const raptorHeadlights=el('raptorHeadlights'),raptorHandbrake=el('raptorHandbrake');
const raptorHeld=new Set(),raptorPointers=new Map();
const raptorGpsHUD=el('raptorGpsHUD'),raptorGpsCanvas=el('raptorGpsCanvas'),raptorGpsText=el('raptorGpsText');
const raptorControls=[raptorTraction,raptorDestination,raptorHeadlights,raptorHandbrake];
const raptorPressed=(k)=>raptorHeld.has(k)||raptorPointers.has(k);
const isCompact=()=>mode==='compact';
const isTractor=()=>mode==='tractor'||isFieldTractor()||!!aux;
const isCombine=()=>mode==='combine';
const hasVehicleView=()=>isTractor()||isCombine()||isTruck()||isCompact()||isRaptor();
const woodGroups=[];
let flourContract,shopOrders=null,orderNote='';
const orderButton=el('flourOrder');
let millTrial,trialStops=[],trialFocus=null,millView=null,millRunning=false,millDemolitionId=null;
let mudPatches=[],sandboxMudVisuals=new Map(),truckTraction,compactTraction,bigTraction,truckMud=null,compactMud=null;
let haul=null,truckMesh=null,truckDrive=null,truckNotice='',truckNoticeTime=0,truckPulse=0,truckGuide=[],truckGuidePoint=null;
const truckMap=el('truckMap'),truckLoad=el('truckLoad'),truckDrop=el('truckDrop'),truckRoute=el('truckRoute'),truckItem=el('truckItem');
const largeHitch=el('largeHitch'),largeWork=el('largeWork'),yardGuide=el('yardGuide');
let compactRack,largeRack,compactYard,largeYard,compactTools,largeTools,implementHelper,largeNotice=0,compactWorkNote='';
let compactHaul=null,compactMesh=null,compactDrive=null,compactTipTime=0,compactNotice=0,compactPulse=0,compactDirty=false;
let lastManualCombine=null,parkedManual=null,compactDriveBlock=null;
const compactBlockText={
 boundary:'Fim do mapa. Vire ou dê ré.',
 water:'O solo está alagado. Use a estrada para atravessar.',
 solid:'Estrutura da fazenda no caminho.',
 implement:'Implemento estacionado no caminho.',implementSpace:'Falta espaço para o implemento passar.',
 combine:'A colheitadeira está no caminho do trator ou da carretinha.',
 trailer:'A carretinha estacionada está no caminho.',
 hitch:'A carretinha dobrou no engate. Endireite o volante e avance devagar.'
};
const compactHitch=el('compactHitch'),compactTip=el('compactTip'),compactWork=el('compactWork'),compactSwitch=el('compactSwitch'),cartUnload=el('cartUnload');
const trialMoney=n=>'R$ '+n.toLocaleString('pt-BR');
const quietWeather=matchMedia('(prefers-reduced-motion: reduce)').matches;
const settings={trees:1,grass:.62,reach:.84,water:true,contact:false,detail:1,particles:'off'};
const mobileDisplay=typeof navigator!=='undefined'&&(/Android|iPhone|iPad/i.test(navigator.userAgent??'')||matchMedia('(pointer: coarse)').matches);
let perfMode=performanceMode(null,mobileDisplay);
try{perfMode=performanceMode(localStorage.getItem(AGRO_PERFORMANCE_KEY),mobileDisplay);}catch{}
const perfGate=createFrameGate();
function applyPerformance(){renderer?.setPixelRatio(Math.min(devicePixelRatio||1,AGRO_PERFORMANCE[perfMode].ratio));renderer?.setSize(innerWidth,innerHeight);perfGate.reset();}
function showPerformance(){
 showPanel('Desempenho e temperatura');lines('Economia limita a 30 FPS e reduz a resolução de renderização; a física, as máquinas e o mapa continuam completos. Se o celular aquecer demais, pause o jogo e deixe esfriar.');
 for(const [id,p] of Object.entries(AGRO_PERFORMANCE)){
  const b=button(p.name+(perfMode===id?' · ativo':''),()=>{perfMode=id;try{localStorage.setItem(AGRO_PERFORMANCE_KEY,id);}catch{}applyPerformance();showPerformance();});b.setAttribute('aria-pressed',String(perfMode===id));panelBody.append(b);
 }
 panelBody.append(button('Voltar',mode==='map'?showGameMenu:closePanel));
}

function compatibleProgress(s){
 return s?.version===1&&s.seed===map.seed&&Number.isSafeInteger(s.clock)&&s.clock>=0&&
   Number.isInteger(s.starterId)&&s.starterId>=0&&!!s.farm;
}
function loadProgress(){
 if(isCoop)return null;
 try{
  const raw=localStorage.getItem(AGRO_SAVE_KEY);if(!raw)return null;
  const s=JSON.parse(raw);
  activeRun=s?.run??null;
  if(s?.fresh===true&&s.version===1&&s.seed===map.seed&&typeof activeRun==='string')return null;
  if(!compatibleProgress(s))throw Error('Save inválido');
  return s;
 }catch{saveLocked=true;return null;}
}
function snapshotProgress(){
 const p=tractorDrive?.pose??tractorPose;
 return JSON.stringify({version:1,run:activeRun,seed:map.seed,clock:world.getClock(),starterId,farm:farm.snapshot(),logistics:logistics?.snapshot(),weather:weather?.snapshot(),garage:garageSite?{site:garageSite,stored:garage?.snapshot()??[],transit:garageTransit}:null,fleetPos:Object.fromEntries(Object.entries(campAux).map(([id,v])=>[id,{...(v.controller?.parkPose?.()??{x:v.pose.x,z:v.pose.z,yaw:v.pose.yaw}),tool:v.tool,...(v.id==='excavator'?{arm:v.arm}:v.id==='backhoe'?{joints:v.joints}:v.id==='meca'?{grip:v.grip?.snapshot()}:{})}])),...(isCampaign?{campaign:campaign.state(),walker:walk??campWalker,arrival:campArrival,introKit:campKit,tractorTaught:campTractorTaught,campSites,campHome}:{}),helpers:helpers?.snapshot(),itinerary:helpers?.itinerary(),millTrial:millTrial?.state(),flourContract:flourContract?.snapshot(),shopOrders:shopOrders?.snapshot(),raptorDeal:raptorDeal?.snapshot(),raptor:ownsRaptor()?{...raptorDrive?.snapshot(),headlights:raptorLights,destination:raptorNav?.key??null}:null,haul:haul?.snapshot(),compact:compactHaul?.snapshot(),compactTools:compactRack?.snapshot(compactHaul?.pose),largeTools:largeRack?.snapshot(tractorDrive?.pose??tractorPose),lastManualCombine:mode==='combine'?{id:drive.id,x:drive.d.x,z:drive.d.z,yaw:drive.d.yaw}:lastManualCombine,combinePark,airstrip,airplane:planeState?planeSnapshot(planeState,isSandbox):null,planeInvert,earth:earth?.snapshot(),...(holiday?{holiday:holiday.snapshot()}:{}),...(isSandbox?{fallenTrees:sandboxTrees?.snapshot()??[],removedTrees:sandboxTrees?.removedSnapshot()??[],roadsBuilt:sandboxRoads?.snapshot()??[],roadsRemoved:sandboxSurfaces?.snapshot()??[],course:raptorCircuit,sandboxRocks:raptorTrail?.rocks,movedStones:env?.stoneSnapshot(),demolition:demolition?.snapshot()??[],fleetDamage:fleetDamage?.snapshot()??[],runwayRemoved}:{}),...(isWaterMap?{irrigation:irrigation?.snapshot(farm)??[]}:{}),loaderPose:tractor?.loaderPose,tractorPose:p?{x:p.x,z:p.z,yaw:p.yaw}:null});
}
function readActiveRun(raw){return raw?JSON.parse(raw)?.run??null:null;}
function save(manual=false){
 if(restarting||isCoop)return;
 if(saveLocked){if(manual)announce('O save antigo está protegido porque não foi possível carregá-lo.');return;}
 try{
  if(readActiveRun(localStorage.getItem(AGRO_SAVE_KEY))!==activeRun){
   if(manual)announce('A partida mudou em outra aba. Recarregue antes de salvar.');
   return;
  }
  localStorage.setItem(AGRO_SAVE_KEY,snapshotProgress());
  if(manual)announce('Partida agrícola salva neste navegador.');
 }catch{if(manual)announce('O navegador não conseguiu gravar a partida.');}
}
function previousProgress(){
 try{
  const s=JSON.parse(localStorage.getItem(AGRO_PREVIOUS_KEY));
  return compatibleProgress(s)?s:null;
 }catch{return null;}
}
function changeProgress(restore,notice){
 if(restarting)return;
 try{
  const raw=localStorage.getItem(AGRO_SAVE_KEY);
  if(!saveLocked&&readActiveRun(raw)!==activeRun){
   uiText(notice,'A partida mudou em outra aba. Recarregue a página e tente novamente.');
   return;
  }
  const target=restore?previousProgress():{version:1,seed:map.seed,fresh:true};
  if(!target){uiText(notice,'Não foi possível recuperar a partida anterior.');return;}
  const run=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  // Keep the current game intact until the local backup and restart marker are written.
  const oldBackup=localStorage.getItem(AGRO_PREVIOUS_KEY),backup=saveLocked?raw:snapshotProgress();
  if(backup)localStorage.setItem(AGRO_PREVIOUS_KEY,backup);
  try{localStorage.setItem(AGRO_SAVE_KEY,JSON.stringify({...target,run}));}
  catch(error){
   if(oldBackup===null)localStorage.removeItem(AGRO_PREVIOUS_KEY);
   else localStorage.setItem(AGRO_PREVIOUS_KEY,oldBackup);
   throw error;
  }
  restarting=true;
 }catch{
  uiText(notice,'O navegador não conseguiu gravar a cópia. A partida não foi trocada. Libere espaço e tente de novo.');
  return;
 }
 location.reload();
}
function confirmProgress(restore=false){
 showPanel(restore?'Recuperar partida anterior?':'Começar do zero?');
 lines(restore
  ?'A última partida guardada neste navegador volta a ser a atual. A partida de agora fica guardada no lugar dela.'
  :'Você volta ao campo e aos veículos de início. A partida atual fica guardada neste navegador como a última partida anterior.');
 const row=document.createElement('div');row.className='rows';
 const confirm=button(restore?'Recuperar partida':'Começar do zero',()=>changeProgress(restore,notice));
 confirm.className='reset-confirm';
 const cancel=button('Cancelar',closePanel);cancel.setAttribute('autofocus','');
 const notice=document.createElement('p');notice.setAttribute('role','status');
 row.append(cancel,confirm);panelBody.append(row,notice);
}
function panelGroup(title){
 const head=document.createElement('h3'),row=document.createElement('div');head.className='panel-group';head.textContent=title;row.className='rows';
 panelBody.append(head,row);return row;
}
function showGameMenu(){
 endLogisticsBuild();
 showPanel('Configurações');
 panelGroup('Aparelho').append(button('Desempenho e temperatura',showPerformance));
 panelGroup('Modo de jogo').append(button(isCampaign?'Abrir Sandbox':'Jogar Carreira',()=>{save();location.href=isCampaign?'./?v=01126':'./?modo=carreira&v=01126';}));
 const row=panelGroup('Partida'),reset=button('Começar do zero',()=>confirmProgress());reset.className='reset-confirm';
 if(previousProgress())row.append(button('Recuperar partida anterior',()=>confirmProgress(true)));
 row.append(reset);
 lines('Seu progresso é salvo neste navegador. Carreira e Sandbox têm partidas separadas.');
}
const handLabel=(task,p)=>task==='plow'?'Arar com enxada':task==='seed'?'Semear à mão':'Colher '+cropName(p).toLowerCase();
function campaignProducts(s){return [['Farinha no saco',s.flour],...(s.tractor||s.goods.cornmeal||s.goods.oil?[['Fubá no saco',s.goods.cornmeal],['Óleo de canola',s.goods.oil]]:[])];}
const truckRow=()=>[({flour:'Farinha',cornmeal:'Fubá',oil:'Óleo'})[haul?.cargo?haul.item:'flour']+' no caminhão',haul?.cargo??0];
const cartRow=()=>[LOGISTICS_CROPS[compactHaul?.cargo?compactHaul.crop:'wheat']+' na carretinha',compactHaul?.cargo??0];
function campaignStock(){
 const s=campaign.state(),bags=farm.baggedCrops();
 showPanel('Estoque');
 inventoryRows([['Saldo',trialMoney(s.cash)],...Object.entries(CAMP_CHAINS).filter(([crop])=>crop==='wheat'||s.tractor||bags[crop]).map(([crop,r])=>[r.crop+' no saco',bags[crop]??0]),...campaignProducts(s),
  ...(s.tractor?[cartRow()]:[]),...(campOwned('truck')?[truckRow()]:[])]);
 lines('Grãos viram produto na moenda. Produtos são vendidos no Mercado Agrícola.');
 const row=document.createElement('div');row.className='rows';panelBody.append(row);
 row.append(button('Ver Mercado Agrícola',()=>campNear(campSites.market)?campaignMarket():campaignLocate('market')),button('Ver moenda',()=>campNear(campSites.mill)?campaignMill():campaignLocate('mill')));
}
function campaignCropMenu(note=''){
 const p=farm.get(starterId);if(!p){campaignFields();return;}
 showPanel('O que plantar?');
 lines(note||'Campo atual: '+cropName(p)+'. Escolha antes de começar a semear. Pode colher à mão ou, quando tiver, com a colheitadeira.');
 const row=document.createElement('div');row.className='rows';
 for(const [crop,r] of Object.entries(CAMP_CHAINS)){
  const b=button(r.crop+' → '+r.name+' · '+trialMoney(r.price)+'/un.',()=>{
   if(!campaign.state().tractor||!farm.setCrop(starterId,crop)){
    campaignCropMenu('Termine a safra atual e esvazie o tanque da colheitadeira antes de trocar.');return;
   }
   handActive=false;handCell=-1;
   refresh(farm.get(starterId));save();campaignCropMenu('Sementes escolhidas: '+r.crop+'.');
  });
  b.disabled=p.crop===crop||p.plantedAt!==null||p.cover.includes('2')||!!p.tank;
  row.append(b);
 }
 row.append(button('Voltar ao objetivo',()=>campaignGuide()));panelBody.append(row);
}
function campaignPoint(kind){
 if(kind==='mill'||kind==='shop'||kind==='market')return campSites?.[kind];
 if(kind==='tractor')return compactHaul?.pose;
 if(kind in CAMP_FLEET)return campVehiclePose(kind);
 if(kind==='combine')return lastManualCombine;
 if(kind==='dock')return campaignDockPoint();
 if(kind==='house')return campHome&&localPoint(campHome,doorCenter.x,doorCenter.z);
 const p=farm.get(starterId);
 return p?{x:p.x+(p.width-1)/2,z:p.z+(p.depth-1)/2}:map.spawn;
}
function finishArrival(){
 if(campArrival!=='cinematic')return;
 campArrival='house';
 el('arrivalScene').hidden=true;quickMenu.hidden=false;
 campFilm.park();
 campWalker=campFilm.walkStart();
 goHome();startWalk();save();
}
function updateArrival(dt){
 campTime=Math.min(ARRIVAL_SECONDS,campTime+dt);
 campFilm.render(campTime,camera);
 if(campTime>=ARRIVAL_SECONDS){finishArrival();return;}
 uiText(el('arrivalCaption'),campTime<2.4?'Chegada à fazenda':campTime>ARRIVAL_CAP+2.76?'Agora é a pé.':'');
}
function openHouseMural(){
 if(!walk||!campHome||campArrival!=='house'){campaignGuide();return;}
 const t=introTarget(campHome,walk,campKit);
 if(!t.ready)return;
 if(t.id==='tools')campKit.tools=true;
 else if(t.id==='seeds'&&campKit.tools){campKit.seeds=true;campArrival='farm';}
 campHomeVisual?.userData.setKit(campKit);
 campMarker.visible=false;closePanel();campaignWalkStatus();save();
}
const careerProject=new T.Vector3(),careerEye=new T.Vector3();
// Uma linha de situação e a próxima ação dentro do trator pequeno e da colheitadeira.
function vehicleHint(){
 const usable=b=>b&&!b.hidden&&!b.disabled;
 const p=farm.get(isCombine()?drive.id:starterId);
 const out={label:'VEÍCULO',title:campaignGoal().title,instruction:el('operationInfo').textContent,button:null};
 if(isCombine()){
  const left=farm.secondsLeft(p);
  if(p.plantedAt!==null&&left>0&&!p.tank)out.instruction='Cultura ainda verde · faltam '+left+' s';
  else out.instruction=drive.brief??out.instruction;
  out.button=[unload,cartUnload,implement].find(usable)??null;
  return out;
 }
 const cart=compactHaul.attached,tool=compactRack.attached;
 out.button=[compactTip,...(tool?[compactWork]:cart?[]:[compactHitch])].find(usable)??null;
 if(tool&&compactRack.lowered&&p){
  const c=farm.coverage(p);const done=tool==='plow'?p.area-c.raw:c.seeded;
  out.instruction=(tool==='plow'?'Arado: ':'Semeado: ')+done+'/'+p.area+' · '+(done<p.area?'avance pelas fileiras':tool==='plow'?'troque pela semeadeira no pátio':'campo completo');
  if(compactWorkNote)out.instruction=compactWorkNote;
 }
 if(!tractorLessonOpen(p))return out;
 if(cart&&compactHaul.cargo){out.title='Carretinha carregada';return out;}
 out.label='AULA DO TRATOR';
 const d=compactHaul.pose,dx=p.x+(p.width-1)/2-d.x,dz=p.z+(p.depth-1)/2-d.z,far=Math.hypot(dx,dz);
 if(cart){out.title='1/4 · Solte a carretinha';out.instruction='Pare e toque no botão';out.button=usable(compactHitch)?compactHitch:null;}
 else if(!tool){
  const near=compactRack.status(d,false);
  out.title='2/4 · Engate o arado';out.instruction=near.id==='seed'?'Esta é a semeadeira. O arado está na vaga ao lado':near.ok?'Toque no botão para engatar':near.id?near.reason:toolYardNote(compactYard,d);
  if(near.id!=='plow')out.button=null;
 }else if(tool==='seed'){out.title='2/4 · Engate o arado';out.instruction='Devolva a semeadeira ao pátio e engate o arado';out.button=null;}
 else if(!compactRack.lowered){
  const side=Math.cos(driverRightAngle(d.yaw,Math.atan2(dx,dz)))>.65?'à frente':Math.sin(driverRightAngle(d.yaw,Math.atan2(dx,dz)))>.28?'à direita':Math.sin(driverRightAngle(d.yaw,Math.atan2(dx,dz)))<-.28?'à esquerda':'atrás';
  const there=far<Math.max(p.width,p.depth)/2+3.5;
  out.title='3/4 · '+(there?'Baixe o arado':'Leve o arado ao campo');out.instruction=there?'Pare antes das fileiras e toque no botão':'Campo a '+Math.round(far)+' m '+side;
  if(!there)out.button=null;
 }else out.title='4/4 · Are o campo';
 return out;
}
function updateVehicleGuide(){
 const guide=el('careerGuide'),action=el('careerAction');
 el('careerFocus').hidden=el('careerCrop').hidden=true;vehicleAction=null;
 if(panel.open||document.body.dataset.menuOpen==='true'){guide.hidden=action.hidden=true;return;}
 const t=vehicleHint();if(last<exitNoticeUntil)t.instruction=exitNotice;guide.hidden=false;
 uiText(el('careerLabel'),t.label);uiText(el('careerStep'),t.title);uiText(el('careerInstruction'),t.instruction);
 vehicleAction=t.button;action.hidden=!t.button;if(t.button)uiText(action,t.button.textContent);
}
let vehicleAction=null;
function updateCareerGuide(){
 if(isCompact()&&compactHaul?.pose||isCombine()&&drive){updateVehicleGuide();return;}
 const guide=el('careerGuide'),marker=el('careerFocus'),action=el('careerAction'),crop=el('careerCrop');vehicleAction=null;
 if(!isCampaign||!walk||!careerHint||panel.open||document.body.dataset.menuOpen==='true'){
  guide.hidden=marker.hidden=action.hidden=crop.hidden=true;return;
 }
 const t=careerHint;guide.hidden=false;crop.hidden=!t.pick;uiText(el('careerLabel'),'OBJETIVO');uiText(el('careerStep'),t.title);
 const dist=t.point?Math.hypot(t.point.x-walk.x,t.point.z-walk.z):0;
 let where='';
 if(t.point&&!t.ready){
  const dx=t.point.x-walk.x,dz=t.point.z-walk.z,delta=Math.atan2(dx,-dz)-walk.yaw,
   angle=Math.atan2(Math.sin(delta),Math.cos(delta));
  where=(Math.abs(angle)<.55?'↑ Em frente':angle>2.4||angle< -2.4?'↶ Atrás':angle>0?'→ À direita':'← À esquerda')+' · '+Math.max(1,Math.ceil(dist))+' m';
 }
 uiText(el('careerInstruction'),t.ready?t.instruction:[where,t.instruction].filter(Boolean).join(' · '));
 action.hidden=!t.action||!t.ready;
 if(!action.hidden)uiText(action,t.action);
 marker.hidden=true;
 if(!t.point||t.stage==='grow')return;
 careerProject.set(t.point.x,t.y,t.point.z);careerEye.copy(careerProject).applyMatrix4(camera.matrixWorldInverse);
 if(careerEye.z>=-.05)return;
 careerProject.project(camera);
 if(Math.abs(careerProject.x)>.87||Math.abs(careerProject.y)>.70)return;
 marker.hidden=false;
 marker.style.left=(50+careerProject.x*50).toFixed(2)+'%';marker.style.top=(50-careerProject.y*50).toFixed(2)+'%';
 marker.disabled=!t.ready||!t.action;uiText(marker,t.marker??'Objetivo');
}
function careerAction(){
 if(vehicleAction){const b=vehicleAction;if(!b.hidden&&!b.disabled&&!panel.open)b.onclick();updateCareerGuide();return;}
 if(!isCampaign||!walk||!careerHint?.ready||panel.open)return;
 if(campArrival==='house'){openHouseMural();return;}
 if(careerHint.stage==='createField'){beginFieldMark();return;}
 if(careerHint.switchTo){
  const id=careerHint.switchTo;
  if(selectCareerField(id))campaignWalkStatus();else campaignField(id,'Descarregue o tanque da colheitadeira do campo atual antes de trocar.');
  return;
 }
 if(careerHint.hand){toggleHand();return;}
 if(careerHint.stage==='grow'){campaignGuide();return;}
 inspectAhead();
}
const campNear=(point,r=2.2)=>!!(walk&&point&&Math.hypot(walk.x-point.x,walk.z-point.z)<=r);
const campLessons={
  createField:['field','Demarque um campo','Escolha dois cantos de um terreno livre e confirme a nova área.'],
  plow:['field','1/6 · Prepare a terra','Use o analógico esquerdo pra chegar ao campo. Toque em Arar com enxada e ande por cada fileira.'],
  seed:['field','2/6 · Semeie o trigo','Toque em Semear à mão. Passe em todas as fileiras, igual fez com a enxada.'],
  grow:['field','3/6 · Espere o trigo crescer','Enquanto isso, visite a moenda ou a concessionária.'],
  harvest:['field','4/6 · Colha o trigo','Toque em Colher trigo e ande pelas fileiras. O trigo vai pro seu saco.'],
  mill:['mill','5/6 · Moa o trigo','Siga o losango amarelo. Perto da moenda, toque em Abrir Moenda manual e gire a manivela até moer o que precisa.'],
  sell:['market','6/6 · Venda a farinha','Siga até o Mercado Agrícola e toque em Vender farinha. Você recebe o dinheiro no balcão.'],
  offer:['market','Primeira venda feita!','Abra o Mercado Agrícola e veja a encomenda de '+FIRST_ORDER_FLOUR+' farinhas. Ela é opcional e paga um bônus.'],
  deliver:['market','Entregue a encomenda','Leve a farinha ao Mercado Agrícola e toque em Entregar encomenda.'],
  buyCombine:['shop','Compre sua colheitadeira','Volte à Concessionária SET7 para comprar a colheitadeira. Ela será entregue à beira do seu campo.'],
  driveCombine:['combine','Use a colheitadeira','Aproxime-se da colheitadeira. Baixe a plataforma e passe pelo trigo maduro. Depois, descarregue na doca.'],
  collect:['dock','Recolha o trigo da doca','Aproxime-se da doca a pé e toque em Recolher trigo para colocar a carga no saco.'],
  buy:['shop','Compre seu primeiro trator','Volte ao balcão e toque em Comprar trator. Depois aproxime-se dele para dirigir.'],
};
function campaignGoal(p=farm.get(starterId)){
 const state=campaign.state(),stage=campaignLesson(farm,p,state,{byHand:handActive});
 if(campArrival==='house')return {kind:'house',title:campKit.tools?'Pegue as sementes no baú':'Entre na cabana e pegue as ferramentas',detail:'Siga o marcador. Use o analógico para andar e arraste a tela para olhar.',stage:'house'};
 let [kind,title,detail]=campLessons[stage];
 const culture=p?cropName(p).toLowerCase():'trigo';
 if(p&&p.crop!=='wheat'&&['seed','grow','harvest'].includes(stage)){
  title=title.replace('o trigo',(p.crop==='canola'?'a ':'o ')+culture);
  detail=stage==='harvest'?'Ative '+handLabel('harvest',p)+' e passe pelas fileiras maduras.':stage==='seed'?'Toque em Semear à mão e passe em todas as fileiras.':'Enquanto cresce, confira a moenda e a prensa.';
 }
 if(state.tractor&&stage==='mill'){title='Processe sua colheita';detail='Vá à moenda. Trigo vira farinha, milho vira fubá e canola vira óleo na prensa.';}
 if(state.tractor&&stage==='sell'){title='Venda seus produtos';detail='Leve os produtos a pé até o Mercado Agrícola.';}
 if(stage==='driveCombine')detail='Entre na colheitadeira, baixe a plataforma e passe pela cultura madura. Descarregue na doca.';
 if(stage==='collect'){title='Recolha os grãos da doca';detail='Aproxime-se a pé e toque em Recolher grãos.';}
 if(stage==='plow'&&tractorLessonOpen(p)&&!handActive&&!nearField(p))return {kind:'tractor',title:'Conheça seu trator',detail:'Aproxime-se do trator e toque em Entrar. Se preferir, continue com a enxada no campo.',stage:'tractor'};
 return {kind,title:state.sold?title.replace(/^\d\/6 · /,''):title,detail:stage==='grow'?'Faltam '+farm.secondsLeft(p)+' s. '+detail:detail,stage};
}
// Aula opcional do primeiro trator: só enquanto há terra para arar no campo atual.
const tractorLessonOpen=p=>isCampaign&&!!p&&campaign.state().tractor&&!campTractorTaught&&handJob(farm,p)==='plow';
const nearField=p=>!!walk&&walk.x>=p.x-1.8&&walk.x<=p.x+p.width+.8&&walk.z>=p.z-1.8&&walk.z<=p.z+p.depth+.8;
function endTractorLesson(){if(campTractorTaught)return;campTractorTaught=true;save();}
const campName={tractor:'Trator',field:'Campo',mill:'Moenda manual',shop:'Concessionária SET7',market:'Mercado Agrícola',house:'Casa',dock:'Doca do campo',combine:'Colheitadeira'};
function campaignGuide(welcome=false){
 const state=campaign.state(),{kind,title,detail,stage}=campaignGoal();
 showPanel(welcome?'Sua primeira safra':'Meu objetivo');
 const goal=document.createElement('strong');goal.textContent=title;panelBody.append(goal);
 lines(detail);
 if(stage==='grow'&&!welcome){
  const visits=document.createElement('div');visits.className='rows';panelBody.append(visits);
  visits.append(button('Visitar a moenda',()=>campaignVisit('mill')),button('Visitar a concessionária',()=>campaignVisit('shop')));
 }
 if(welcome)lines('Você começa a pé, com sementes e ferramentas de mão. O primeiro objetivo é vender sua própria farinha.');
 else inventoryRows([['Saldo',trialMoney(state.cash)],...Object.entries(CAMP_CHAINS).filter(([crop])=>crop==='wheat'||state.tractor).map(([crop,r])=>[r.crop+' no saco',farm.baggedCrops()[crop]??0]),...campaignProducts(state),['Primeiro trator',state.tractor?'Comprado':trialMoney(FIRST_TRACTOR_PRICE)]]);
 if(state.tractor&&!state.combine)lines('Próxima compra: Colheitadeira · '+trialMoney(state.cash)+' de '+trialMoney(FIRST_COMBINE_PRICE)+'.');
 if(state.order==='active')lines('Encomenda: '+Math.min(state.flour,FIRST_ORDER_FLOUR)+'/'+FIRST_ORDER_FLOUR+' farinhas no saco.');
 const row=document.createElement('div');row.className='rows';
 const play=button(welcome?'Ir para o campo':walk?'Continuar a pé':'Começar a caminhar',()=>{if(!walk)startWalk();else closePanel();});play.className='helper-primary';row.append(play);
 if(stage==='tractor')row.append(button('Já sei usar o trator',()=>{endTractorLesson();closePanel();if(walk)campaignWalkStatus();}));
 if(!welcome&&stage!=='createField')row.append(button('Ver '+campName[kind]+' no mapa',()=>campaignLocate(kind)));
 row.append(button('Meus campos',campaignFields),button('Demarcar campo',beginFieldMark));
 if(state.tractor){
  const active=CAREER_ORDERS.filter(o=>state.contracts?.[o.id]==='active');
  if(active.length)lines('Missões aceitas: '+active.map(o=>o.name).join(' · ')+'. Entregue no Mercado Agrícola.');
  if(shopOrders.active)row.append(button('Pedido do caminhão · '+orderLine(),()=>showShopOrders()));
  const bags=farm.baggedCrops();
  lines('Grãos no saco: '+(stockText(bags)||'nenhum')+'.');
  if(farm.get(starterId))row.append(button('Escolher cultura',()=>campaignCropMenu()));
 }
 panelBody.append(row);
}
function campaignVisit(kind){
 campVisit=kind;
 if(!walk)startWalk();
 else{closePanel();campaignWalkStatus();}
}
function campaignLocate(kind){
 if(walk)leave();
 closePanel();
 const p=campaignPoint(kind);
 if(p)viewAt(p.x,p.z,9);
 announce('A câmera mostra o destino. Toque em Caminhar para ir até lá a pé.',['Caminhar',()=>startWalk()]);
}
function campaignWalkStatus(){
 const p=farm.get(starterId),t=handJob(farm,p),btn=el('handTool');
 if(campHome&&campArrival==='house'){
  const target=introTarget(campHome,walk,campKit);
  const labels={door:['1/3 · Entre na cabana','Use o analógico para passar pela porta','Porta',null],
   tools:['2/3 · Pegue as ferramentas','Aproxime-se do suporte e toque no botão','Ferramentas','Pegar ferramentas'],
   seeds:['3/3 · Abra o baú','Aproxime-se e toque para pegar sementes de trigo','Baú de sementes','Abrir baú e pegar sementes']};
  const [title,instruction,marker,action]=labels[target.id];careerHint={...target,title,instruction,marker,action,stage:'house'};
  btn.hidden=true;handActive=false;campMarker.visible=false;
  const inspect=el('inspectWalk');inspect.classList.toggle('campaign-next',target.ready);uiText(inspect,target.ready?action:'Meu objetivo');
  uiText(el('operationTitle'),title);uiText(el('operationInfo'),instruction);
  camera.updateMatrixWorld();updateCareerGuide();
  return;
 }
 if(campHome&&insideHouse(campHome,walk.x,walk.z)){
  const title='Saia da cabana',instruction='Passe pela porta para continuar';
  btn.hidden=true;handActive=false;campMarker.visible=false;
  careerHint={title,instruction,stage:'leave',point:localPoint(campHome,doorCenter.x,doorCenter.z),y:1.35,ready:false,action:null,marker:'Porta'};
  const inspect=el('inspectWalk');inspect.classList.remove('campaign-next');uiText(inspect,'Meu objetivo');
  uiText(el('operationTitle'),title);uiText(el('operationInfo'),instruction);
  return;
 }
 if(!p){
  btn.hidden=true;handActive=false;const goal=campaignGoal(null),target=goal.kind==='field'?null:campaignPoint(goal.kind);
  const ready=goal.stage==='createField'||campNear(target),action=goal.stage==='createField'?'Demarcar novo campo':ready?'Abrir '+campName[goal.kind]:null;
  campMarker.visible=!!target&&!ready;if(campMarker.visible)campMarker.position.set(target.x,1.4+(campHome?houseFloor(campHome,target.x,target.z):0),target.z);
  careerHint={title:goal.title,stage:goal.stage,point:target,y:1.4,ready,action,instruction:goal.detail,marker:campName[goal.kind]};
  uiText(el('operationTitle'),goal.title);uiText(el('operationInfo'),goal.detail);uiText(el('inspectWalk'),action??'Meu objetivo');
  return;
 }
 const onField=farm.at(Math.round(walk.x),Math.round(walk.z))?.id===p.id;
 const nearby=nearField(p);
 btn.hidden=!nearby||!t;
 if(!t)handActive=false;
 if(t)uiText(btn,(handActive?'Parar · ':'')+handLabel(t,p));
 btn.setAttribute('aria-pressed',String(handActive));
 const place=campNear(campSites.mill)?'Moenda manual':campNear(campSites.market)?'Mercado Agrícola':campNear(campSites.shop)?campName.shop:campNear(compactHaul?.pose)?'Trator pequeno':null;
 const byDock=p.stock>0&&campNear(campaignDockPoint(),1.95);
 const byCombine=campaign.state().combine&&campNear(lastManualCombine,2.45);
 const inspect=el('inspectWalk'),v=campWalkVehicle();
 uiText(inspect,byDock?(p.crop==='wheat'&&!p.stockCrops?.corn&&!p.stockCrops?.canola?'Recolher trigo':'Recolher grãos'):byCombine?'Entrar na colheitadeira':place?'Abrir '+place:v?'Entrar: '+garageName(v):'Meu objetivo');
 const goal=campaignGoal(p);
 if(goal.stage!=='grow')campVisit=null;
 const visiting=goal.stage==='grow'&&campVisit;
 const {kind,title,stage}=visiting?{kind:campVisit,title:'Visite a '+campName[campVisit],stage:'visit'}:goal;
 const target=campaignPoint(kind);
 const arrival=kind==='field'?nearby:campNear(target,kind==='tractor'?1.8:kind==='combine'?2.45:kind==='dock'?1.95:2.2);
 campMarker.visible=!arrival&&!!target&&stage!=='grow';
 if(campMarker.visible)campMarker.position.set(target.x,(earth?.height(target.x,target.z)??0)+(kind==='field'?1.3:2.05),target.z);
 let where='';
 if(target&&!arrival&&stage!=='grow'){
  const dx=target.x-walk.x,dz=target.z-walk.z,angle=Math.atan2(dx,-dz)-walk.yaw;
  const bearing=Math.atan2(Math.sin(angle),Math.cos(angle));
  where=campName[kind]+' · '+Math.round(Math.hypot(dx,dz))+' células '+(Math.abs(bearing)<.56?'à frente':Math.abs(bearing)>2.55?'atrás':bearing>0?'à direita':'à esquerda');
 }
 const cov=farm.coverage(p),progress=t==='plow'?p.area-cov.raw:t==='seed'?cov.seeded:p.area-cov.seeded;
 const toolNow=arrival&&stage===t,visitNow=arrival&&((kind==='dock'&&byDock)||(kind==='combine'&&byCombine)||(kind==='mill'||kind==='shop'||kind==='market')&&!!place);
 btn.classList.toggle('campaign-next',toolNow&&!handActive);
 inspect.classList.toggle('campaign-next',visitNow);
 const action=toolNow?(handActive?'Parar ferramenta':handLabel(t,p)):visitNow?inspect.textContent:stage==='grow'?'Meu objetivo':null;
 // Em pé noutro campo com trabalho pendente: oferece assumi-lo sem abrir o Menu.
 const here=farm.at(Math.round(walk.x),Math.round(walk.z)),hereJob=here&&here.id!==p.id&&!handActive&&!visitNow?handJob(farm,here):null;
 const canPick=toolNow&&t==='seed'&&!handActive&&campaign.state().tractor&&!p.cover.includes('2')&&!p.tank;
 careerHint={title,stage,point:target,y:(target?earth?.height(target.x,target.z)??0:0)+(kind==='field'?.65:1.4),
  ready:!!action,action,hand:toolNow,marker:campName[kind]??'Objetivo',
  instruction:toolNow?(handActive?'Passe pelas fileiras · '+progress+'/'+p.area:'Toque no botão para começar'):(visitNow?'Toque no botão destacado':stage==='grow'?'Aguarde '+farm.secondsLeft(p)+' s':stage==='tractor'&&arrival?'Toque em Entrar para dirigir':'Use o analógico e siga o marcador')};
 if(canPick){careerHint.pick=true;careerHint.instruction='Semeie '+cropName(p).toLowerCase()+' ou escolha outra cultura';}
 if(hereJob){
  careerHint={...careerHint,title:'Campo '+here.id+' · '+({harvest:'pronto para colher',plow:'falta arar',seed:'falta semear'})[hereJob],point:null,ready:true,hand:false,pick:false,
   switchTo:here.id,action:'Cultivar este campo',instruction:'O objetivo está no Campo '+p.id+'. Toque para trocar'};
 }
 uiText(el('operationTitle'),title);
 uiText(el('operationInfo'),toolNow?handActive?(onField?'Passe pela próxima fileira':'Entre no campo')+' · '+progress+'/'+p.area:
  'Toque em '+handLabel(t,p)+' · '+progress+'/'+p.area:visitNow?'Toque em '+inspect.textContent+'.':
  stage==='grow'?farm.secondsLeft(p)+' s · Toque em Meu objetivo para escolher uma visita.':
  where+' · Arraste a tela para olhar. Use o analógico para andar.');
}
function campaignHand(){
 const p=farm.at(Math.round(walk.x),Math.round(walk.z)),j=handJob(farm,p);
 if(!handActive||!j||p?.id!==starterId||campArrival==='house')return;
 const x=Math.round(walk.x),z=Math.round(walk.z),cell=world.idx(x,z);
 if(handCell===cell)return;
 handCell=cell;
 const r=farm.work(p.id,j,x,z,0,1,{hand:true});
 if(r.changed){
  handMotion=.25;handShown=j;refresh();
  if((j==='plow'&&!r.plot.cover.includes('0'))||(j==='seed'&&r.plot.plantedAt!==null)||(j==='harvest'&&r.plot.plantedAt===null)){
   handActive=false;save();
  }
 }
}
const sandboxHandLabels={plow:'Enxada',seed:'Sementes',harvest:'Foice'};
function syncSandboxHand(){
 if(!isSandbox||!walk)return;
 el('handChoose').hidden=el('handTool').hidden=false;
 uiText(el('handChoose'),'Ferramenta: '+sandboxHandLabels[sandboxHandMode]);
 uiText(el('handTool'),handActive?'Parar ferramenta':'Usar '+sandboxHandLabels[sandboxHandMode].toLowerCase());
 el('handTool').setAttribute('aria-pressed',String(handActive));
 uiText(el('operationInfo'),handActive?'Caminhe pelo solo para '+({plow:'arar',seed:'semear',harvest:'colher'}[sandboxHandMode])+'.':'Escolha a ferramenta e toque em Usar.');
}
function sandboxHand(){
 if(!isSandbox||!walk||!handActive)return;
 const x=Math.round(walk.x),z=Math.round(walk.z),i=world.idx(x,z);
 if(i<0||handCell===i)return;
 handCell=i;
 const out=farm.manualWork(sandboxHandMode,x,z,0,1,{hand:true});
 noteFreeWork(out);
 if(out.changed){handMotion=.25;handShown=sandboxHandMode;refresh();}
 else if(out.reason)uiText(el('operationInfo'),out.reason);
}
function chooseSandboxHand(){
 if(!isSandbox||!walk)return;
 showPanel('Ferramentas manuais');
 lines('O trabalho define a forma do campo, sem demarcação.');
 const list=document.createElement('div');list.className='rows';
 for(const [tool,label] of Object.entries(sandboxHandLabels))list.append(button(label,()=>{
  sandboxHandMode=tool;handActive=false;handCell=-1;handTools?.use(null,0);closePanel();syncSandboxHand();setQuickMenu(true);
 }));
 panelBody.append(list);
}
function toggleHand(){
 if(isSandbox&&walk){handActive=!handActive;handCell=-1;sandboxHand();syncSandboxHand();setQuickMenu(false);save();return;}
 if(!isCampaign||!walk||campArrival==='house'||el('handTool').hidden)return;
 handActive=!handActive;handCell=-1;campaignHand();campaignWalkStatus();
}
function campaignMill(note=''){
 if(!campNear(campSites.mill))return;
 const state=campaign.state(),bags=farm.baggedCrops();
 showPanel(state.tractor?'Moenda e prensa':'Moenda manual');
 panel.dataset.campMill='1';
 inventoryRows([['Trigo no saco',bags.wheat??0],...(state.tractor?[['Milho no saco',bags.corn??0],['Canola no saco',bags.canola??0]]:[]),...campaignProducts(state)]);
 lines(note||(state.tractor?'Escolha o que processar. Cada operação usa até '+MILL_BATCH+' grãos do saco.':'Cada giro transforma até '+MILL_BATCH+' trigos em farinha.'));
 if(state.order==='active')lines('Encomenda: '+Math.min(state.flour,FIRST_ORDER_FLOUR)+'/'+FIRST_ORDER_FLOUR+' farinhas.');
 const rows=document.createElement('div');rows.className='rows';
 const labels={wheat:'Girar a manivela',corn:'Moer milho → Fubá',canola:'Prensar canola → Óleo'};
 for(const [crop,r] of Object.entries(CAMP_CHAINS)){
  if(crop!=='wheat'&&!state.tractor)continue;
  const b=button(campCrank&&campBatch===crop?'Processando…':labels[crop],()=>{
   if(!campNear(campSites.mill)||campCrank||!(farm.baggedCrops()[crop]>0))return;
   campBatch=crop;campCrank=r.seconds;campaignMill();
  });
  b.disabled=!(bags[crop]>0)||!!campCrank;b.className='helper-primary';rows.append(b);
 }
 if((!campProcessable(bags,state)&&campGoods(state))||(state.order==='active'&&state.flour>=FIRST_ORDER_FLOUR))
  rows.append(button('Seguir para o mercado',()=>{closePanel();campaignWalkStatus();}));
 panelBody.append(rows);
}
function campaignMarket(note=''){
 if(!campNear(campSites.market))return;
 showPanel('Mercado Agrícola');
 const s=campaign.state();
 inventoryRows([['Saldo',trialMoney(s.cash)],...campaignProducts(s).filter(([,n])=>n||!s.tractor),...(s.tractor?[]:[['Trator pequeno',trialMoney(FIRST_TRACTOR_PRICE)]])]);
 lines(note||(s.tractor?'A cooperativa compra farinha, fubá e óleo de canola neste balcão.':'A cooperativa compra a farinha que você traz até aqui. Use o dinheiro para comprar seu primeiro trator na concessionária.'));
 const row=document.createElement('div');row.className='rows';
 const heading=text=>{const p=document.createElement('p');p.textContent=text;row.append(p);};
 if(s.sold&&!s.tractor&&s.order==='available'){
  lines('Encomenda da cooperativa: '+FIRST_ORDER_FLOUR+' farinhas por '+trialMoney(FIRST_ORDER_FLOUR*FLOUR_UNIT_PRICE)+' + '+trialMoney(FIRST_ORDER_BONUS)+' de bônus. A venda comum continua disponível.');
  const accept=button('Aceitar encomenda',()=>{
   if(campNear(campSites.market)&&campaign.acceptOrder()){save();campaignMarket('Encomenda aceita. Volte com '+FIRST_ORDER_FLOUR+' farinhas no saco.');}
  });
  accept.className='helper-primary';row.append(accept);
 }
 if(s.order==='active'){
  const ready=s.flour>=FIRST_ORDER_FLOUR;
  const deliver=button(ready?'Entregar encomenda · '+trialMoney(FIRST_ORDER_FLOUR*FLOUR_UNIT_PRICE+FIRST_ORDER_BONUS):
   'Encomenda · '+s.flour+'/'+FIRST_ORDER_FLOUR+' farinhas',()=>{
   if(!campNear(campSites.market))return;
   const earned=campaign.deliverOrder();
   if(earned){save();campaignMarket('Encomenda entregue: '+trialMoney(earned)+', já com o bônus.');}
  });
  deliver.disabled=!ready;deliver.className='helper-primary';row.append(deliver);
 }
 const sell=button((s.order==='active'?'Vender avulso · ':'Vender farinha · ')+trialMoney(s.flour*FLOUR_UNIT_PRICE),()=>{
  if(!campNear(campSites.market))return;
  const earned=campaign.sell();if(earned){save();campaignMarket('Venda concluída: '+trialMoney(earned)+'.');}
 });
 sell.className=s.order==='available'&&s.sold?'':'helper-primary';if(s.flour)row.append(sell);
 if(s.tractor||s.goods.cornmeal||s.goods.oil)for(const kind of ['corn','canola']){
  const recipe=CAMP_CHAINS[kind],n=s.goods[recipe.item];
  const b=button('Vender '+recipe.name.toLowerCase()+' · '+trialMoney(n*recipe.price),()=>{
   if(!campNear(campSites.market))return;
   const paid=campaign.sellProduct(recipe.item);
   if(paid){save();campaignMarket(recipe.name+' vendido: '+trialMoney(paid)+'.');}
  });
  if(n)row.append(b);
 }
 if(s.tractor){
  const bags=farm.baggedCrops();
  for(const [crop,r] of Object.entries(CAMP_CHAINS)){
   const n=bags[crop]??0,b=button('Vender '+r.crop+' ('+n+') · '+trialMoney(n*RAW_PRICES[crop]),()=>{
    if(!campNear(campSites.market)||saveLocked)return;
    const paid=campaign.sellRaw(farm,crop);if(paid){save();campaignMarket('Grãos vendidos: '+trialMoney(paid)+'.');}
   });if(n)row.append(b);
  }
  if(!s.flour&&!s.goods.cornmeal&&!s.goods.oil&&!Object.values(bags).some(Boolean))heading('Nada no saco para vender agora.');
  row.append(button(shopOrders.active?'Pedido do caminhão · '+orderLine():'Pedidos para o caminhão',()=>showShopOrders()));
  heading('Missões opcionais, com bônus por entrega:');
  for(const o of CAREER_ORDERS){
   const state=s.contracts?.[o.id],n=o.item==='flour'?s.flour:s.goods[o.item];
   const label=state==='complete'?'✓ '+o.name:state==='active'?'Entregar '+o.name+' · '+Math.min(n,o.quantity)+'/'+o.quantity:'Aceitar '+o.name+' · '+o.quantity+' un. · bônus '+trialMoney(o.bonus);
   const b=button(label,()=>{
    if(!campNear(campSites.market)||saveLocked)return;
    if(state==='active'){const paid=campaign.deliverContract(o.id);if(paid){save();campaignMarket('Missão concluída! Recebeu '+trialMoney(paid)+'.');}}
    else if(campaign.acceptContract(o.id)){save();campaignMarket('Missão aceita. Traga os produtos até aqui.');}
   });b.disabled=state==='complete'||state==='active'&&n<o.quantity;
   // Entrega pronta vem antes da venda avulsa, que não paga o bônus.
   if(state==='active'&&!b.disabled){b.className='helper-primary';row.prepend(b);}else row.append(b);
  }
 }
 panelBody.append(row);
}
function campaignShop(note=''){
 if(!campNear(campSites.shop))return;
 showPanel('Concessionária SET7');
 const s=campaign.state(),row=document.createElement('div');row.className='rows';
 inventoryRows([['Saldo',trialMoney(s.cash)],['Trator pequeno',s.tractor?'Comprado':trialMoney(FIRST_TRACTOR_PRICE)]]);
 lines(note||'Compre veículos com o dinheiro das suas vendas. Cada veículo será entregue no mapa, não no inventário.');
 if(!s.tractor){
  const buy=button(s.cash>=FIRST_TRACTOR_PRICE?'Comprar trator · '+trialMoney(FIRST_TRACTOR_PRICE):'Faltam '+trialMoney(FIRST_TRACTOR_PRICE-s.cash),()=>{
   if(!campNear(campSites.shop))return;
   const ok=campaign.buy(()=>!!compactHaul.ensure(campDisplay?null:farm.get(starterId),campSites.shop,campTractorSpace));
   if(ok){
    compactMesh??=createCompactRig(scene);campToolsVisible(true);drawCompact(.04);campPress??=addCampaignPress(scene,campSites.mill);save();
   }
   campaignShop(ok?'Seu trator está estacionado aqui perto. Aproxime-se dele e toque em Entrar. Milho e canola liberados: escolha a cultura antes de semear.':'Não há uma vaga livre para entregar o trator.');
  });
  buy.disabled=s.cash<FIRST_TRACTOR_PRICE;row.append(buy);
 }
 const combineBuy=button(s.combine?'Colheitadeira SET7 comprada':'Comprar colheitadeira SET7 · '+trialMoney(FIRST_COMBINE_PRICE),()=>{
  if(!campNear(campSites.shop))return;
  const bought=campaign.buyCombine(()=>!!farm.get(starterId)&&placeCampaignCombine(farm.get(starterId)));
  if(bought)save();
  campaignShop(bought?'Sua colheitadeira está estacionada perto do campo. Aproxime-se dela a pé para entrar.':'Não há um local livre para entregar a colheitadeira.');
 });
 combineBuy.disabled=!s.tractor||s.combine||s.cash<FIRST_COMBINE_PRICE||!farm.get(starterId);
 if(!s.tractor)lines('Colheitadeira: disponível depois do trator pequeno.');
 else if(!s.combine&&s.cash<FIRST_COMBINE_PRICE)lines('Pra colheitadeira, faltam '+trialMoney(FIRST_COMBINE_PRICE-s.cash)+'. Continue vendendo sua produção.');
 row.append(combineBuy,button('Catálogo de veículos',()=>campaignCatalog()));if(garageAlive())row.append(button('Garagem',showGarage));
 panelBody.append(row);
}
function campaignParking(kind,near,old){
 const parked=Object.keys(CAMP_FLEET).filter(id=>id!==kind&&campOwned(id)).map(campVehiclePose)
  .concat([compactHaul?.pose,compactHaul?.trailer,lastManualCombine]);
 const size=kind==='utv'?1.45:kind==='tracked'?1.18:1;
 const clear=q=>{
  if(!q||![q.x,q.z,q.yaw].every(Number.isFinite)||!(kind==='bike'?trailBikeClear(world,q.x,q.z,q.yaw):canTractor(q.x,q.z,q.yaw))||!findVehicleExit(kind,q,canWalk))return false;
  const blocks=(x,z)=>{
   const i=world.idx(Math.round(x),Math.round(z));
   return i<0||!canWalk(x,z)||world.land[i]!=null||parked.some(v=>v&&Math.hypot(v.x-x,v.z-z)<1.62);
  };
  return ![[0,0],[-.69,-1],[.69,-1],[-.69,1],[.69,1]].some(([a,b])=>{
   const c=Math.cos(q.yaw),s=Math.sin(q.yaw);
   return blocks(q.x+(a*c+b*s)*size,q.z+(-a*s+b*c)*size);
  });
 };
 if(clear(old))return {x:old.x,z:old.z,yaw:old.yaw};
 for(let d=3;d<=13;d++)for(let z=-d;z<=d;z++)for(let x=-d;x<=d;x++){
  if(Math.max(Math.abs(x),Math.abs(z))!==d)continue;
  const a=near.x+x,b=near.z+z,i=world.idx(a,b);
  if(i<0||farm.contains(i)||world.publicRoads.mask[i]||worksBlocked(i,a,b))continue;
  for(const yaw of [0,Math.PI*.5,Math.PI,-Math.PI*.5]){
   const q={x:a,z:b,yaw};if(clear(q))return q;
  }
 }
 return null;
}
function addCampaignLoaderPad(q){
 const pad=new T.Group();pad.name='Vaga do engate da pá';pad.position.set(q.x,.026,q.z);pad.rotation.y=q.yaw;scene.add(pad);
 const path=[[-.75,-1.05],[-.75,.72],[.75,.72],[.75,-1.05],[-.75,-1.05],[0,-1.05],[0,.24],[-.25,-.15],[0,.24],[.25,-.15]];
 const material=new T.LineBasicMaterial({color:0xffd153});
 pad.add(new T.Line(new T.BufferGeometry().setFromPoints(path.map(([x,z])=>new T.Vector3(x,0,z))),material));
 env.refreshAgriculture({x:q.x-2,z:q.z-3,width:5,depth:8});
}
function parkAgroBike(near,old){
 if(campAux.bike)return true;
 const pos=campaignParking('bike',near,old);
 if(!pos)return false;
 const visual=createTrailBike(scene);
 const b=campAux.bike={id:'bike',spec:CAMP_FLEET.bike,pose:pos,visual,controller:null};
 drawAux(b,0,0);return true;
}
function parkUTV(near,old){
 if(campAux.utv)return true;
 const pos=campaignParking('utv',near,old);if(!pos)return false;
 const v=campAux.utv={id:'utv',spec:CAMP_FLEET.utv,pose:pos,visual:createUTV(scene),controller:null};
 drawAux(v,0,0);return true;
}
function prepareCampaignVehicle(id,saved=null){
 const shop=campSites.shop,anchor=shop;
 if(id==='bike')return parkAgroBike(anchor,saved?.fleetPos?.bike);
 if(id==='utv')return parkUTV(anchor,saved?.fleetPos?.utv);
 if(id==='truck'){
  if(!haul.ensure())return false;
  truckMesh??=createAgroTruck(scene,{item:()=>haul?.item});truckMesh.render(gradeTractor(haul.pose,'truck'),0,haul.cargo);
  return true;
 }
 if(id==='plane'){
  if(planeMesh)return true;
  const free=(i,x,z)=>!worksBlocked(i,x??world.coords(i).x,z??world.coords(i).z)&&!earth.hasGround(x??world.coords(i).x,z??world.coords(i).z);
  const strip=airstripAvailable(world,saved?.airstrip,free)?saved.airstrip:findAirstrip(world,map.spawn,free);
  if(!strip)return false;
  airstrip=strip;env.refreshAgriculture(strip);planeMesh=createAgroPlane(scene,strip);
  planeState=restorePlane(saved?.airplane,strip,world,clearPlaneGround);
  planeInvert=saved?.planeInvert===true;planeMesh.render(planeState);return true;
 }
 if(id==='raptor'){
  if(raptorDrive)return true;
  const spot=raptorDisplaySpot(world,shop,(i,x,z)=>!worksBlocked(i,x,z)&&!earth.hasGround(x,z));
  if(!spot)return false;
  raptorYard=spot;addRaptorYard(scene,spot);
  env.refreshAgriculture({x:spot.x-4,z:spot.z-4,width:8,depth:8});
  const r=restoreRaptor(saved?.raptor,raptorLand,spot);
  raptorDrive=createRaptorDrive(bikeLand??raptorLand,r.pose,r.mode==='2H'?'2H':'4H');raptorMesh=createRangerRaptor(scene);
  raptorLights=saved?.raptor?.headlights===true;raptorDrive.state.headlights=raptorLights;raptorMesh.render(raptorDrive.state);
  raptorDirt=createRaptorDirt(scene,raptorLand);raptorRouteVisual=createRaptorRouteVisual(scene,raptorLand);setRaptorScreen();
  const prev=raptorGoal(saved?.raptor?.destination);
  if(prev){raptorNav={...prev,route:[],progress:0,arrived:false};refreshRaptorRoute();}
  return true;
 }
 if(id==='tractor'){
  const pos=campaignParking(id,anchor,saved?.tractorPose);
  if(!pos)return false;
  const clear=(i,x,z)=>!worksBlocked(i,x,z)&&!earth.hasGround(x,z)&&Math.hypot(x-pos.x,z-pos.z)>2.3;
  const yard=restoreImplementYard(world,saved?.largeTools)||findImplementYard(world,anchor,clear);
  const stand=earth.stand??chooseLoaderStand(world,yard??anchor,(i,x,z)=>clear(i,x,z)&&(!yard||Math.hypot(x-yard.x,z-yard.z)>3.8));
  if(!yard||!stand)return false;
  tractorPose=pos;largeYard=yard;earth.setStand(stand);addCampaignLoaderPad(stand);
  largeRack=createFarmImplements(world,yard,saved?.largeTools,tractorPose,false,
   {hitchOffset:.88,halfWidth:0,external:(x,z)=>compactRack.ownOccupies(x,z)||trailerOccupies(compactHaul.trailer,x,z,.1)});
  largeTools.root.visible=false;largeTools=createFarmImplementModels(scene,yard,true);largeTools.render(largeRack,tractorPose);
  tractor.setLoader(earth.mounted,stand);tractor.configureLoader(saved?.loaderPose);
  tractor.root.visible=true;tractor.render(gradeTractor(tractorPose));el('earthMenu').hidden=false;
  env.refreshAgriculture({x:yard.x-4,z:yard.z-4,width:8,depth:8});return true;
 }
 return parkWideTractor(id,anchor,saved?.fleetPos?.[id]);
}
function parkWideTractor(id,anchor,previous){
 if(id!=='medium'&&id!=='tracked')return false;
 if(campAux[id])return true;
 const spec=CAMP_FLEET[id],pos=campaignParking(id,anchor,previous);
 if(!pos)return false;
 const visual=createAgroTractor(scene,{accent:spec.paint,scale:spec.scale,toolSpan:spec.width*1.78/spec.scale,tracked:id==='tracked'});
 const v=campAux[id]={id,spec,pose:pos,visual,tool:previous?.tool==='seed'?'seed':'plow',down:false,controller:null};
 visual.root.name=spec.name;drawAux(v,0,0);return true;
}
// The pedestrian collision mask includes the whole trunk and remains in
// force for walking/light vehicles. Heavy equipment uses physical support.
function heavyPointClear(kind,x,z,r=.16,allowStanding=false){
 if(!isSandbox||!heavyGround)return canWalk(x,z);
 const i=world.idx(Math.round(x),Math.round(z));
 if(i<0||garageAlive()&&garageModel?.blocks(x,z)||baseAgroBlock(i)||campHome&&houseBlocks(campHome,x,z)||
   (riverTrial?.depth(x,z)??0)>=.43||
   (!allowStanding&&sandboxTrees?.blocks(x,z,r,env.treePresent,false))||sandboxTrees?.fallingBlocks(x,z,r)||
   demolition?.blocks(x,z,r,{rubble:false})||heavyGround.blocked(kind,x,z,r))return false;
 return true;
}
function batGround(p){const base=excavatorGround(p,earth.height);return heavyGround?.support('excavator',p,base)??base;}
function motorGraderGround(p){const base=graderGround(p,earth.height);return heavyGround?.support('grader',p,base)??base;}
function graderClear(p){
 const parked=[['tractor',tractorPose],['compact',compactHaul?.pose],['truck',haul?.pose],['raptor',ownsRaptor()?raptorDrive?.state:null],
  ['plane',planeState?.ground?planeState:null],['combine',lastManualCombine],...Object.entries(campAux).filter(([id])=>id!=='grader').map(([id,q])=>[id,q.pose])];
 const level=earth.height(p.x,p.z);
 return graderFits(p,(x,z)=>heavyPointClear('grader',x,z)&&Math.abs(earth.height(x,z)-level)<1.25&&
  !parked.some(([id,q])=>vehicleCovers(id,q,x,z,.20))&&!trailerOccupies(compactHaul?.trailer,x,z,.11)&&
  !compactRack?.ownOccupies(x,z)&&!largeRack?.ownOccupies(x,z));
}
function parkGrader(anchor,old){
 const safe=p=>p&&[p.x,p.z,p.yaw].every(Number.isFinite)&&graderClear(p);
 let p=safe(old)?{x:old.x,z:old.z,yaw:old.yaw}:null;
 for(let d=5;!p&&d<=24;d++)for(let z=-d;!p&&z<=d;z++)for(let x=-d;!p&&x<=d;x++){
  if(Math.max(Math.abs(x),Math.abs(z))!==d)continue;
  const a=Math.round(anchor.x+x),b=Math.round(anchor.z+z);
  if(!earth.allowed(a,b))continue;
  for(const yaw of [0,Math.PI/2])if(safe({x:a,z:b,yaw})){p={x:a,z:b,yaw};break;}
 }
 if(!p)return;
 const v=campAux.grader={id:'grader',spec:GRADER,pose:p,visual:createMotorGrader(scene),controller:null,down:false,angle:1,pass:0,engage:0,moved:false};
 drawAux(v,0,0);
}
function excavatorClear(p,previous=null){
 const occupied=[['tractor',tractorPose],['compact',compactHaul?.pose],['truck',haul?.pose],['raptor',ownsRaptor()?raptorDrive?.state:null],
  ['plane',planeState?.ground?planeState:null],['combine',lastManualCombine],...Object.entries(campAux).filter(([id])=>id!=='excavator').map(([id,q])=>[id,q.pose])];
 return excavatorTerrainPassable(p,earth.height,previous)&&excavatorFits(p,(x,z)=>heavyPointClear('excavator',x,z)&&
  !occupied.some(([id,v])=>vehicleCovers(id,v,x,z,.19))&&!trailerOccupies(compactHaul?.trailer,x,z,.11)&&
  !compactRack?.ownOccupies(x,z)&&!largeRack?.ownOccupies(x,z));
}
function parkExcavator(anchor,old){
 const safe=p=>p&&[p.x,p.z,p.yaw].every(Number.isFinite)&&excavatorClear(p);
 // Reabrir a partida não desloca a máquina que parou na borda da própria escavação.
 let p=old&&[old.x,old.z,old.yaw].every(Number.isFinite)&&excavatorClear(old,old)?{x:old.x,z:old.z,yaw:old.yaw}:null;
 for(let d=5;!p&&d<=25;d++)for(let z=-d;!p&&z<=d;z++)for(let x=-d;!p&&x<=d;x++){
  if(Math.max(Math.abs(x),Math.abs(z))!==d)continue;
  const a=Math.round(anchor.x+x),b=Math.round(anchor.z+z);
  if(!earth.allowed(a,b))continue;
  for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
   const q={x:a,z:b,yaw},tip=excavatorTip(q,DIG);
   if(safe(q)&&earth.allowed(Math.round(tip.x),Math.round(tip.z))){p=q;break;}
  }
 }
 if(!p)return;
 const v=campAux.excavator={id:'excavator',spec:EXCAVATOR,pose:p,visual:createBatExcavator(scene),arm:excavatorArm(old?.arm),
  controller:null,working:false,goal:null,timer:0,notice:'',noticeTime:0};
 drawAux(v,0,0);
}
const excAxisLabels={
 swing:['Giro da cabine','← esquerda · → direita','← direita · → esquerda'],
 stick:['Braço','↑ estender · ↓ recolher','↑ recolher · ↓ estender'],
 boom:['Lança','↑ baixar · ↓ levantar','↑ levantar · ↓ baixar'],
 bucket:['Concha','← recolher · → despejar','← despejar · → recolher'],
 trackLeft:['Esteira esquerda','↑ frente · ↓ ré','↑ ré · ↓ frente'],
 trackRight:['Esteira direita','↑ frente · ↓ ré','↑ ré · ↓ frente']
};
function saveExcPrefs(){try{localStorage.setItem(EXC_CONTROL_KEY,JSON.stringify(excPrefs));}catch{}}
function showExcControls(){
 if(aux?.id!=='excavator')return;
 drivingTouch.reset();resetExcInputs();aux?.controller?.stop?.();keys.clear();loaderKeys.clear();
 showPanel('Controles da escavadeira');
 lines('Analógicos: giro/braço e lança/concha. Alavancas E e D: cada uma move sua esteira para frente ou para trás. Solte para voltar ao neutro. No teclado: T/G (E), Y/H (D).','Toque no movimento que estiver ao contrário. A alteração fica salva neste navegador.');
 const rows=document.createElement('div');rows.className='rows';
 for(const [key,[name,normal,inverted]] of Object.entries(excAxisLabels)){
  const b=button(name+' · '+(excPrefs[key]?inverted:normal),()=>{excPrefs[key]=!excPrefs[key];saveExcPrefs();showExcControls();});
  b.setAttribute('aria-pressed',String(excPrefs[key]));rows.append(b);
 }
 rows.append(button('Inverter os dois analógicos',()=>{for(const key of ['swing','stick','boom','bucket'])excPrefs[key]=!excPrefs[key];saveExcPrefs();showExcControls();}),button('Restaurar padrão ISO',()=>{excPrefs=excavatorControlPrefs(null);saveExcPrefs();showExcControls();}),button('Voltar à escavadeira',()=>{closePanel();syncExc();}));
 panelBody.append(rows);
}
function syncExc(){
 const v=aux;if(v?.id!=='excavator')return;
 el('excSetup').hidden=false;el('excControls').hidden=false;el('driveTouch').hidden=true;
 el('auxTool').hidden=el('excScoop').hidden=false;
 uiText(implement,'Recolher braço');
 implement.setAttribute('aria-pressed',String(!!v.goal));uiText(el('auxTool'),'Posicionar concha');
 const load=Math.round(earth.excavator.length/EARTH_CAPACITY*100);
 uiText(el('excScoop'),load===100?'Concha cheia · 100%':'Recolher · '+load+'%');
 el('excScoop').disabled=load===100;
 uiText(el('operationInfo'),'Concha '+load+'% · '+(v.noticeTime>0?v.notice:'Analógicos do braço · E/D: esteiras independentes.'));
}
function toggleExc(){
 const v=aux;if(v?.id!=='excavator')return;
 resetExcInputs();v.controller.stop();keys.clear();loaderKeys.clear();
 v.noticeTime=0;v.digCredit=0;v.goal=excavatorArm({...PARK,swing:v.arm.swing});syncExc();
}
function prepExc(){if(aux?.id==='excavator'&&aux.working)aux.goal={...DIG,swing:aux.arm.swing};}
function digNotice(v,out){
 const msg={cut:'Terra recolhida · continue o movimento ou levante para transportar.',full:'Concha cheia · levante e despeje a terra.',protected:'Obstáculo ou esteira da máquina · mova a concha para solo livre.',noBite:'Mova a borda da concha para dentro da terra.',open:'Recolha a concha para escavar, em vez de despejar.',air:'Encoste os dentes ou a borda da concha no solo e mova o braço.'};
 v.notice=msg[out.reason]??'';v.noticeTime=1.1;syncExc();
}
function scooping(v,manual=false){
 if(v?.id!=='excavator'||!v.working)return 0;
 const g=batGround(v.pose),p={...v.pose,...g};
 const out=excavatorDig(earth,p,v.arm,v.arm,{manual,pressure:!manual});
 if(manual){digNotice(v,out);if(out.gained)save();}
 return out.gained;
}
function driveExc(v,dt,dirs){
 v.noticeTime=Math.max(0,v.noticeTime-dt);
 const tracks=excavatorLevers(excTrackLeft.state,excTrackRight.state,excTrackKeys,excPrefs);
 if(Math.abs(tracks.left)+Math.abs(tracks.right)>.02)v.goal=null;
 v.controller.updateTracks(dt,tracks.left,tracks.right);v.pose=v.controller.pose;
 {
  const cmd=excavatorArmCommands(excLeft.state,excRight.state,dirs,loaderKeys,excPrefs);
  if(v.working&&Object.values(cmd).some(n=>Math.abs(n)>.04))v.goal=null;
  let next;
  if(v.goal){
   next={...v.arm};let remainder=0;
   for(const id of ['swing','boom','stick','tilt']){
    const d=id==='swing'?Math.atan2(Math.sin(v.goal[id]-next[id]),Math.cos(v.goal[id]-next[id])):v.goal[id]-next[id];
    const speed=id==='tilt'?1.5:.94;next[id]+=Math.sign(d)*Math.min(Math.abs(d),dt*speed);remainder+=Math.abs(d);
   }
   if(remainder<.015){next=v.goal;v.goal=null;}
   const adjusted=stepExcavatorArm(v.arm,{...next,swing:Math.atan2(Math.sin(next.swing),Math.cos(next.swing))});
   next=adjusted.arm;
   if(adjusted.stop){
    v.goal=null;
    if(v.working){v.notice='Limite do braço. Abra a concha ou estenda o braço para continuar.';v.noticeTime=1.3;}
   }
  }else{
   const adjusted=driveArm(v.arm,dt,cmd);
   next=adjusted.arm;
   if(adjusted.stop&&v.working){v.notice='Limite do braço. Abra a concha ou estenda o braço para continuar.';v.noticeTime=1.3;}
  }
  const g=batGround(v.pose),p={...v.pose,...g},old=excavatorTip(p,v.arm,g.ground),requested=excavatorTip(p,next,g.ground);
  // Any controlled lateral cutting, stick motion or pressure downward
  // can cut. Lifting alone or opening to discharge cannot collect soil.
  const pressure=cmd.boom<-.06||Math.abs(cmd.stick)>.06||Math.abs(cmd.swing)>.06||cmd.bucket<-.06||
   (cmd.bucket>.06&&requested.y<old.y-.003&&next.tilt<.58);
  if(v.working&&!v.goal&&pressure){
   v.digCredit=Math.min(9,(v.digCredit??0)+dt*(isSandbox?78*Math.max(.12,Math.min(1,Math.max(Math.abs(cmd.boom),Math.abs(cmd.stick),Math.abs(cmd.swing),Math.abs(cmd.bucket)))):105));
   const limit=Math.floor(v.digCredit);
   if(limit){
    v.digCredit-=limit;
    const out=excavatorDig(earth,p,v.arm,next,{pressure:true,limit});
    if(out.gained||out.contact&&v.noticeTime<=0)digNotice(v,out);
   }
  }else v.digCredit=0;
  // Permit the portion of the motion that reaches the soil instead of
  // rejecting a whole frame and freezing the arm at a bank.
  const accepted=excavatorGroundStep(p,v.arm,next,earth.height),tip=excavatorTip(p,accepted,g.ground);
  const movingEdge=Math.hypot(tip.x-old.x,tip.y-old.y,tip.z-old.z)>.0001;
  const impact=v.working&&movingEdge&&sandboxTrees?sandboxTrees.hit(old.x,old.z,tip.x,tip.z,{radius:.45,force:100,minY:Math.min(old.y,tip.y)-.20,maxY:Math.max(old.y,tip.y)+.20,enabled:env.treePresent}):null;
  for(const p of impact?.felled??[])env.refreshAgriculture({x:p.i,z:p.j,width:1,depth:1});
  const logs=v.working&&movingEdge&&sandboxTrees&&!impact?.blocked?moveFallenLogs(old,tip):null;
  if(logs?.blocked){v.notice='Tronco preso. Empurre pelo outro lado.';v.noticeTime=1.4;}
  else if(logs?.moved){v.notice='Tronco deslocado · leve para fora da área.';v.noticeTime=1.4;}
  if(!impact?.blocked&&!logs?.blocked)v.arm=accepted;
  if(v.goal&&accepted!==next){
   if(v.working)v.goal=null;
   else v.arm=stepExcavatorArm(v.arm,{...v.arm,boom:v.arm.boom-dt*.78,tilt:Math.min(v.arm.tilt,.10)}).arm;
  }
 }
 v.visual.centerWorld(excCenter);const x=excCenter.x,y=excCenter.y,z=excCenter.z;
 drawAux(v,dt,0);v.visual.centerWorld(excCenter);
 const limit=n=>Math.max(-3.8,Math.min(3.8,n/Math.max(.013,dt)));
 excMotion.x=limit(excCenter.x-x);excMotion.y=limit(excCenter.y-y);excMotion.z=limit(excCenter.z-z);
 syncExc();applyTractorCamera(dt);
}
function backhoeSupport(v){
 const base=backhoeGround(v.pose,earth.height);
 const ground=heavyGround?.support('backhoe',v.pose,base)??base;
 return {...v.pose,...ground,wheelLift:ground.wheelLift??base.wheelLift,ground:ground.ground+v.joints.legs*.085,pitch:ground.pitch+v.joints.legs*.09};
}
function backhoeClear(p,previous=null){
 const parked=[['tractor',tractorPose],['compact',compactHaul?.pose],['truck',haul?.pose],['raptor',ownsRaptor()?raptorDrive?.state:null],['plane',planeState?.ground?planeState:null],['combine',lastManualCombine],...Object.entries(campAux).filter(([id])=>id!=='backhoe').map(([id,q])=>[id,q.pose])];
 return backhoeTerrainPassable(p,earth.height,previous)&&backhoeFits(p,(x,z,part)=>{
  if(part==='body'&&!heavyPointClear('backhoe',x,z))return false;
  if(part==='raised'){
   const i=world.idx(Math.round(x),Math.round(z));
   if(i<0||garageAlive()&&garageModel?.blocks(x,z)||baseAgroBlock(i)||sandboxTrees?.blocks(x,z,.12,env.treePresent,false)||sandboxTrees?.fallingBlocks(x,z,.12)||demolition?.blocks(x,z,.12,{rubble:false}))return false;
  }
  return !parked.some(([id,q])=>vehicleCovers(id,q,x,z,.12))&&!trailerOccupies(compactHaul?.trailer,x,z,.11)&&!compactRack?.ownOccupies(x,z)&&!largeRack?.ownOccupies(x,z);
 });
}
function parkBackhoe(anchor,old){
 const safe=p=>p&&[p.x,p.z,p.yaw].every(Number.isFinite)&&backhoeClear(p);
 // Keep an old machine in its actual saved position even if its excavation
 // changed the surface; never teleport its cargo into a new excavation pit.
 let p=old&&[old.x,old.z,old.yaw].every(Number.isFinite)&&world.idx(Math.round(old.x),Math.round(old.z))>=0?{x:old.x,z:old.z,yaw:old.yaw}:null;
 for(let d=8;!p&&d<=35;d++)for(let z=-d;!p&&z<=d;z++)for(let x=-d;!p&&x<=d;x++){
  if(Math.max(Math.abs(x),Math.abs(z))!==d)continue;
  for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){const q={x:Math.round(anchor.x+x),z:Math.round(anchor.z+z),yaw};if(safe(q)&&!garageContains(garageSite,q.x,q.z,3)){p=q;break;}}
 }
 if(!p)return;
 const joints=backhoeState(old?.joints),v=campAux.backhoe={id:'backhoe',spec:BACKHOE,pose:p,joints,visual:createBackhoe(scene),controller:null,station:joints.legs>.01?'rear':'front',legTarget:joints.legs,credit:0,parking:false};
 drawAux(v,0,0);if(!v.visual.safeRear()){v.joints={...BACKHOE_PARK,lift:joints.lift,frontTilt:joints.frontTilt,legs:joints.legs};drawAux(v,0,0);}
}
function drawBackhoe(v,travel=0){
 v.pose.outriggers=v.joints.legs;v.visual.render(backhoeSupport(v),v.joints,travel,earth.height);
}
function syncBackhoe(note=''){
 const v=aux;if(v?.id!=='backhoe')return;
 const rear=v.station==='rear',legs=v.joints.legs,front=earth.backhoeFront.length,rearLoad=earth.backhoeRear.length;
 el('driveTouch').hidden=rear;earthJoystick.hidden=rear;el('excControls').hidden=!rear;
 el('backhoeMode').hidden=el('backhoeLegs').hidden=false;el('excScoop').hidden=false;el('auxTool').hidden=!rear;
 uiText(el('backhoeMode'),rear?'Voltar à pá frontal':'Operar retro');
 uiText(el('backhoeLegs'),v.legTarget?'Recolher estabilizadores':'Baixar estabilizadores');
 el('backhoeLegs').setAttribute('aria-pressed',String(!!v.legTarget));el('backhoeLegs').disabled=!rear;
 uiText(el('auxTool'),v.parking?'Recolhendo braço…':'Recolher braço traseiro');
 const load=rear?rearLoad:front,capacity=rear?BACKHOE_CAPACITY.backhoeRear:BACKHOE_CAPACITY.backhoeFront;
 uiText(el('loaderAmount'),Math.round(front/BACKHOE_CAPACITY.backhoeFront*100)+'%');
 uiText(el('excScoop'),'Recolher terra · '+Math.round(load/capacity*100)+'%');
 el('excScoop').disabled=load>=capacity;
 uiText(el('operationInfo'),note||(rear?(((legs>=.99?'Estabilizadores apoiados':v.legTarget?'Baixando estabilizadores':v.legNotice||'Estabilizadores recolhidos — braço ativo')+' · '+Math.round(rearLoad/BACKHOE_CAPACITY.backhoeRear*100)+'%')):'Pá frontal · '+Math.round(front/BACKHOE_CAPACITY.backhoeFront*100)+'% · ↑ levantar · → despejar'));
}
function backhoeCanDeploy(v){
 const base=earth.height(v.pose.x,v.pose.z);
 for(const s of [-1,1]){const q=localToMap(v.pose,s*1.36,-1.58);
  if(!heavyPointClear('backhoe',q.x,q.z,.21)||fleetTargets('backhoe').some(t=>t.contains(q.x,q.z))||Math.abs(earth.height(q.x,q.z)-base)>.47)return false;
 }
 return true;
}
function deployBackhoe(v){
 v.legTarget=backhoeCanDeploy(v)?1:0;
 v.legNotice=v.legTarget?'':'Sem apoio para os pés — braço ativo';
}
function backhoeLegs(){
 const v=aux;if(v?.id!=='backhoe'||v.station!=='rear')return;
 if(v.legTarget){if(!rearTransport(v.joints)){syncBackhoe('Recolha o braço traseiro primeiro.');return;}v.legTarget=0;v.legNotice='';}
 else deployBackhoe(v);
 // Changing the support posture must not reset an independently held arm.
 syncBackhoe();
}
function switchBackhoe(){
 const v=aux;if(v?.id!=='backhoe')return;
 if(Math.abs(v.pose.speed??0)>.1){syncBackhoe('Pare completamente antes de trocar de posição.');return;}
 if(v.station==='rear'){
  if(!rearTransport(v.joints)||v.joints.legs>.001||v.legTarget){syncBackhoe('Recolha o braço e os estabilizadores antes de dirigir.');return;}
  v.station='front';
 }else{v.station='rear';v.pose.speed=0;deployBackhoe(v);}
 drivingTouch.reset();loaderTouch.reset();resetExcInputs();keys.clear();loaderKeys.clear();v.credit=0;v.parking=false;setQuickMenu(false);syncBackhoe();applyTractorCamera(.016,true);save();
}
function backhoeCut(v,before,after,limit){
 const type=v.station==='rear'?'backhoeRear':'backhoeFront';
 return collectSoil(earth,before,after,{excavator:type,limit,margin:.19,ignore:(x,z)=>protectBackhoe(v.pose,x,z,v.joints.legs)}).gained;
}
function scoopBackhoe(v){
 if(v?.id!=='backhoe')return;
 const e=v.visual.edge(v.station);const n=backhoeCut(v,e,e,12);
 if(n)save();syncBackhoe(n?'Terra recolhida.':'Encoste os dentes no solo e mova a concha.');
}
function driveBackhoe(v,dt,dirs){
 const rear=v.station==='rear';const a=v.joints;
 const before=v.visual.edge(v.station);
 const oldGap=excavatorContactGap(before,earth.height);
 const toward=(a,b,n)=>a+Math.sign(b-a)*Math.min(n,Math.abs(b-a));
 let n={...a,legs:toward(a.legs,v.legTarget,dt*.75)},pressure=false,opening=false,travel=0,force=0,transporting=false;
 if(rear){
  const cmd=excavatorArmCommands(excLeft.state,excRight.state,dirs,loaderKeys,excPrefs);
  if(Object.values(cmd).some(x=>Math.abs(x)>.04))v.parking=false;
  if(v.parking){
   for(const k of ['boom','stick','tilt','swing'])n[k]=toward(a[k],BACKHOE_PARK[k],dt*.75);
   if(rearTransport(n)){n={...BACKHOE_PARK,lift:a.lift,frontTilt:a.frontTilt,legs:n.legs};v.parking=false;}
  }else{
   n={...backhoeCommand(a,dt,cmd,'rear'),legs:n.legs};
   pressure=cmd.boom<-.04||Math.abs(cmd.stick)>.04||Math.abs(cmd.swing)>.04||cmd.bucket<-.04;
   opening=cmd.bucket>.04&&n.tilt>.58;force=Math.max(Math.abs(cmd.boom),Math.abs(cmd.stick),Math.abs(cmd.swing),Math.abs(cmd.bucket));
  }
 }else if(!rear){
  const s=loaderTouch.state,cmd={lift:s.held?s.forward:Number(loaderKeys.has('KeyI'))-Number(loaderKeys.has('KeyK')),tip:s.held?s.x:Number(loaderKeys.has('KeyL'))-Number(loaderKeys.has('KeyJ'))};
  n={...backhoeCommand(a,dt,cmd,'front'),legs:n.legs};
  const {throttle,turn}=vehicleAxes(dirs,drivingTouch.state);
  transporting=Math.abs(throttle)>.02&&Math.abs(cmd.lift)+Math.abs(cmd.tip)<.04&&a.lift<.29;
  travel=v.controller.update(dt,a.legs>.001||!rearTransport(a)?0:oldGap<.10?Math.sign(throttle)*Math.min(.48,Math.abs(throttle)):throttle,turn);
  v.pose=v.controller.pose;
  pressure=!transporting&&(travel>.002||cmd.lift<-.04||cmd.tip<-.04);force=Math.max(Math.abs(cmd.lift),Math.abs(cmd.tip),Math.abs(throttle));
  opening=cmd.tip>.04&&n.frontTilt>.55;
 }
 v.joints=n;drawBackhoe(v,travel);
 if(rear&&!v.visual.safeRear()){
  // Allow axes independently to back away from a collision.
  v.joints={...a,legs:n.legs};
  for(const k of ['boom','stick','tilt','swing']){
   const old=v.joints[k];v.joints[k]=n[k];drawBackhoe(v);
   if(!v.visual.safeRear())v.joints[k]=old;
  }drawBackhoe(v);
 }
 let after=v.visual.edge(v.station);
 // Transport pose keeps the raised loader clear as the front wheels climb
 // a bank; do not excavate merely because an elevated bucket crosses it.
 if(transporting&&excavatorContactGap(after,earth.height)<.16){v.joints.lift=Math.max(-.78,v.joints.lift-dt*1.25);drawBackhoe(v);after=v.visual.edge(v.station);}
 // Steel at the cutting edge reacts to world contacts as well as soil.
 if(sandboxTrees&&before.some((q,i)=>q.distanceTo(after[i])>.012)){
  let blocked=false;
  for(const i of [0,6,12]){
   const from=before[i],to=after[i];
   if(from.distanceTo(to)<.012)continue;
   const hit=sandboxTrees.hit(from.x,from.z,to.x,to.z,{radius:.17,force:100,minY:Math.min(from.y,to.y)-.12,maxY:Math.max(from.y,to.y)+.20,enabled:env.treePresent});
   for(const f of hit.felled)env.refreshAgriculture({x:f.i,z:f.j,width:1,depth:1});
   blocked||=hit.blocked||!!demolition?.blocks(to.x,to.z,.12,{rubble:false})||fleetTargets('backhoe').some(t=>t.contains(to.x,to.z)&&to.y<earth.height(to.x,to.z)+1.8);
  }
  if(blocked&&rear){v.joints={...a,legs:v.joints.legs};drawBackhoe(v);after=v.visual.edge(v.station);pressure=false;}
 }
 if(pressure&&!opening&&!v.parking){
  v.credit=Math.min(9,v.credit+dt*68*(rear&&n.legs<.99?.65:1)*Math.max(.12,Math.min(1,force)));const limit=Math.floor(v.credit);
  if(limit){v.credit-=limit;backhoeCut(v,before,after,limit);}
 }else v.credit=0;
 // Soil is support, not something the steel can pass through. Limit the
 // motion to the remaining surface after the swept cutter removes soil.
 const target={...v.joints};
 const gap=()=>excavatorContactGap(v.visual.edge(v.station),earth.height);
 if(gap()<Math.min(-.13,oldGap)-.002){
  const keys=rear?['boom','stick','tilt','swing']:['lift','frontTilt'];let lo=0,hi=1;
  for(let i=0;i<8;i++){const t=(lo+hi)/2;for(const k of keys)v.joints[k]=a[k]+(target[k]-a[k])*t;drawBackhoe(v);
   if(gap()>=Math.min(-.13,oldGap)-.002&&(!rear||v.visual.safeRear()))lo=t;else hi=t;
  }
  for(const k of keys)v.joints[k]=a[k]+(target[k]-a[k])*lo;drawBackhoe(v);
 }
 syncBackhoe();applyTractorCamera(dt);
}

// Park this high-clearance walker outside the existing sheds. No
// implement, terrain treatment or production action is attached to it.
// Ambient grass, bushes, stones and the terrain's decorative mesh do
// not participate in MECA movement. Feet use the actual edited soil,
// plus the top of a settled trunk or fragment, even below water.
let mecaSupportTargets=null;
const mecaSupportRay=new T.Raycaster(),mecaSupportOrigin=new T.Vector3(),mecaSupportDown=new T.Vector3(0,-1,0);
function mecaSurface(x,z){
 let h=earth.height(x,z);if(!isSandbox)return h;
 for(const q of env?.movedStoneObstacles(x,z,.55)??[])h=Math.max(h,logTop(q,x,z));
 for(const q of sandboxTrees?.wheelObstacles(x,z,.55)??[])if(!q.hullOnly)h=Math.max(h,logTop(q,x,z));
 for(const q of demolition?.rubbleObstacles(x,z,.55)??[])if(q.rest)h=Math.max(h,rubbleTop(q,x,z));
 // A parked machine or an implement is a possible support surface, not
 // an invisible wall. Raycast only nearby actual visible geometry.
 for(const t of mecaSupportTargets??fleetTargets('meca')){
  if(!t.root.visible||!t.contains(x,z))continue;
  t.root.updateWorldMatrix(true,true);mecaSupportRay.set(mecaSupportOrigin.set(x,h+12,z),mecaSupportDown);
  for(const hit of mecaSupportRay.intersectObject(t.root,true)){
   let visible=true;for(let n=hit.object;n;n=n.parent){if(!n.visible){visible=false;break;}if(n===t.root)break;}
   if(visible&&hit.point.y>h){h=hit.point.y;break;}
  }
 }
 return h;
}
function mecaClear(p,previous=null){
 const moving=!!previous;
 const parked=moving?[]:[['tractor',tractorPose],['compact',compactHaul?.pose],['truck',haul?.pose],['raptor',ownsRaptor()?raptorDrive?.state:null],['plane',planeState?.ground?planeState:null],['combine',lastManualCombine],...Object.entries(campAux).filter(([id])=>id!=='meca').map(([id,v])=>[id,v.pose])];
 const destroyed=new Set();
 const clear=mecaFits(p,(x,z,u,v)=>{
  const i=world.idx(Math.round(x),Math.round(z));
  if(i<0)return false;
  // No camera/pedestrian mask: it treated small rubble and every fallen
  // tree as an impassable wall and rejected uneven terrain at shoulders.
  const solid=()=>!!demolition?.blocks(x,z,.20,{rubble:false});let blocked=solid();
  if(moving&&blocked){
   const a=mecaAt(previous,u,v),r=demolition.hit(a,{x,z},18,.31,{climbLimit:1.1});
   for(const id of r.destroyed)destroyed.add(id);blocked=solid();
  }
  if(blocked||baseAgroBlock(i)||garageAlive()&&garageModel?.blocks(x,z)||campHome&&houseBlocks(campHome,x,z,true))return false;
  if(!moving&&(sandboxTrees?.blocks(x,z,.18,env.treePresent)||parked.some(([id,q])=>vehicleCovers(id,q,x,z,.23))||trailerOccupies(compactHaul?.trailer,x,z,.18)||compactRack?.ownOccupies(x,z)||largeRack?.ownOccupies(x,z)))return false;
  // During driving, low objects are handled by the feet's contact surface.
  // Their normal collision and damage remain active for other vehicles.
  return true;
 },earth.height);
 for(const id of destroyed){
  const o=demolition.objects.get(id),b=o.bounds;env.refreshAgriculture({x:b.x0-2,z:b.z0-2,width:b.x1-b.x0+4,depth:b.z1-b.z0+4});
 }
 if(destroyed.size)save();
 return clear;
}
// Aircraft-style altitude is local to this jump only: do not trigger
// ground destruction along the whole airborne trajectory. Conservatively
// keep intact structures and map boundaries as swept horizontal barriers.
function mecaAirClear(p,old,y){
 const free=mecaFits(p,(x,z)=>{
  const i=world.idx(Math.round(x),Math.round(z));
  if(i<0||baseAgroBlock(i)||garageAlive()&&garageModel?.blocks(x,z)||campHome&&houseBlocks(campHome,x,z,true)||demolition?.blocks(x,z,.20,{rubble:false}))return false;
  return true;
 },earth.height);
 if(free&&y<=earth.height(p.x,p.z)+1.15)fellVehicleTrees('meca',old,p);
 return free;
}
// The grip carries actual registered entities, never copies inventory.
const mecaGripPoint=new T.Vector3(),mecaGripOrigin=new T.Vector3(),mecaGripBox=new T.Box3();
function mecaGripCandidates(v,p){
 const a=[],r=MECA_GRIP.reach+2.2;
 for(const q of sandboxTrees.query(p.x,p.z,r)){
  if(q.held||q.age<1.15)continue;
  const y=earth.height(q.x,q.z)+.18*q.sx,tip={x:q.x+Math.sin(q.yaw)*q.length,z:q.z+Math.cos(q.yaw)*q.length};
  const point=nearestSegmentPoint(p,{x:q.x,y,z:q.z},{...tip,y:earth.height(tip.x,tip.z)+.18*q.sx});
  a.push({kind:'tree',id:q.id,point,q,aperture:Math.max(.01,Math.min(.30,(2*q.r-.15)/1.65))});
 }
 for(let z=Math.floor(p.z-r);z<=Math.ceil(p.z+r);z++)for(let x=Math.floor(p.x-r);x<=Math.ceil(p.x+r);x++){
  const q=sandboxTrees.standing.get(world.idx(x,z));if(!q||sandboxTrees.isFallen(q.id)||!env.treePresent(q))continue;
  const y=earth.height(q.x,q.z),point=nearestSegmentPoint(p,{x:q.x,y:y+.2,z:q.z},{x:q.x,y:y+q.sy*.74,z:q.z});
  a.push({kind:'tree',id:q.id,point,q,aperture:Math.max(.01,Math.min(.30,(2*q.r-.15)/1.65))});
 }
 for(const q of env.nearbyStones(p.x,p.z,r))a.push({kind:'stone',id:q.id,point:q,q,aperture:Math.min(.65,q.sx*.85)});
 for(const t of fleetTargets('meca'))if(MECA_GRIP.lightVehicles.includes(t.id)&&t.root.visible&&!garage?.stored(t.id)&&Math.abs(t.pose.speed??0)<.05&&Math.hypot(p.x-t.pose.x,p.z-t.pose.z)<r){
  t.root.updateWorldMatrix(true,true);mecaGripBox.setFromObject(t.root);
  const b=mecaGripBox;const point={x:(b.min.x+b.max.x)*.5,y:b.max.y-.15,z:(b.min.z+b.max.z)*.5};
  a.push({kind:'vehicle',id:t.id,point,q:t,aperture:t.id==='utv'?.82:.36});
 }
 return a;
}
function captureMecaGrip(v,p){
 const pick=closestGrip(p,mecaGripCandidates(v,p));
 if(!pick)return false;
 let node,record=null;
 if(pick.kind==='tree'){
  record=sandboxTrees.take(pick.id,v.pose.yaw);if(!record)return false;
  node=env.treeCarryModel(record.q,record.upright);env.refreshAgriculture({x:record.q.i-1,z:record.q.j-1,width:3,depth:3});
 }else if(pick.kind==='stone')node=env.takeStone(pick.id);
 else node=pick.q.root;
 if(!node)return false;
 node.updateWorldMatrix(true,true);node.getWorldPosition(mecaGripOrigin);
 // Keep the actual selected surface in the center of the jaws, not
 // the arbitrary offset at which the proximity search found it.
 const offset=mecaGripOrigin.clone().sub(new T.Vector3(pick.point.x,pick.point.y,pick.point.z));
 const envelope=mecaGripBox.setFromObject(node);const bounds={min:envelope.min.clone().sub(mecaGripOrigin),max:envelope.max.clone().sub(mecaGripOrigin)};
 const h={...pick,node,record,offset,bounds,baseBounds:{min:bounds.min.clone(),max:bounds.max.clone()},initialGripQ:v.visual.claw.grip.getWorldQuaternion(new T.Quaternion()),initialCargoQ:node.getWorldQuaternion(new T.Quaternion()),origin:mecaGripOrigin.clone(),yaw:pick.kind==='vehicle'?pick.q.pose.yaw:pick.kind==='tree'?record.q.yaw:0,drop:false,vy:0,settle:.22};
 v.grip.capture(h);save();return true;
}
function gripName(h){return h.kind==='tree'?'Árvore':h.kind==='stone'?'Pedra':h.q.name;}
function gripFree(v,h,x,z){
 const i=world.idx(Math.round(x),Math.round(z));if(i<0||baseAgroBlock(i)||garageAlive()&&garageModel?.blocks(x,z)||demolition?.blocks(x,z,.22,{rubble:false}))return false;
 const others=fleetTargets(h.kind==='vehicle'?h.id:null).filter(o=>o.id!=='meca');
 const soles=v.controller.frame().feet;
 const footBlocked=(x,z)=>soles.some(f=>{const dx=x-f.x,dz=z-f.z,c=Math.cos(f.yaw),s=Math.sin(f.yaw);return Math.abs(dx*c-dz*s)<.48&&Math.abs(dx*s+dz*c)<.66;});
 if(h.kind==='vehicle'){
  const [w,f,t]=VEHICLE_BODY[h.id],c=Math.cos(h.yaw),s=Math.sin(h.yaw),ground=earth.height(x,z);
  for(let u=-w;u<=w+.001;u+=w/2)for(let a=-t;a<=f+.001;a+=(f+t)/5){
   const xx=x+u*c+a*s,zz=z-u*s+a*c;
   if(world.idx(Math.round(xx),Math.round(zz))<0||!canWalk(xx,zz)||Math.abs(earth.height(xx,zz)-ground)>.65||footBlocked(xx,zz)||others.some(o=>o.contains(xx,zz)))return false;
  }
 }else if(h.kind==='tree'&&!h.record.upright){
  const q=h.record.q;
  for(let d=0;d<=q.length;d+=.3){const xx=x+Math.sin(h.yaw)*d,zz=z+Math.cos(h.yaw)*d;if(world.idx(Math.round(xx),Math.round(zz))<0||demolition?.blocks(xx,zz,.14,{rubble:false}))return false;}
 }
 return true;
}
function cargoAllowed(h,p){
 const b=h.bounds;if(!b)return true;
 const x0=p.x+b.min.x,x1=p.x+b.max.x,z0=p.z+b.min.z,z1=p.z+b.max.z,y0=p.y+b.min.y,y1=p.y+b.max.y;
 if(x0<-.5||z0<-.5||x1>world.W-.5||z1>world.H-.5)return false;
 for(const o of demolition?.objects.values()??[]){
  if(o.destroyed||o.bounds.x0>x1||o.bounds.x1<x0||o.bounds.z0>z1||o.bounds.z1<z0)continue;
  if(o.parts.some(q=>q.x0<x1&&q.x1>x0&&q.z0<z1&&q.z1>z0&&q.y0<y1&&q.y1>y0))return false;
 }
 return true;
}
function cargoMoveAllowed(v,next,old){
 const h=v.grip?.held;if(!h||h.drop)return true;
 h.node.getWorldPosition(mecaGripOrigin);
 const p=mecaGripOrigin.clone().add(new T.Vector3(next.x-old.x,0,next.z-old.z));
 return cargoAllowed(h,p)||!cargoAllowed(h,mecaGripOrigin);
}
function setGripWorld(h,p){if(h.node.parent){h.node.parent.updateWorldMatrix(true,false);h.node.position.copy(h.node.parent.worldToLocal(p.clone()));}else h.node.position.copy(p);h.node.updateMatrixWorld(true);}
function gripTarget(v,h){
 const joint=v.visual.claw.grip;const delta=joint.getWorldQuaternion(new T.Quaternion()).multiply(h.initialGripQ.clone().invert());
 const position=joint.getWorldPosition(new T.Vector3()).add(h.offset.clone().applyQuaternion(delta));
 const orientation=delta.clone().multiply(h.initialCargoQ);
 // A conservative rotated envelope for blocking against actual structures.
 const bounds={min:new T.Vector3(Infinity,Infinity,Infinity),max:new T.Vector3(-Infinity,-Infinity,-Infinity)},b=h.baseBounds;
 for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
  const corner=new T.Vector3(x,y,z).applyQuaternion(delta);bounds.min.min(corner);bounds.max.max(corner);
 }
 return {position,orientation,bounds};
}
function setGripRotation(h,q){
 if(h.node.parent){const inverse=h.node.parent.getWorldQuaternion(new T.Quaternion()).invert();h.node.quaternion.copy(inverse.multiply(q));}
 else h.node.quaternion.copy(q);
 h.node.updateMatrixWorld(true);
}
function releaseGripYaw(h){
 if(h.kind==='stone')return 0;
 const axis=h.kind==='tree'&&!h.record.upright?new T.Vector3(0,1,0):new T.Vector3(0,0,1);
 axis.applyQuaternion(h.node.getWorldQuaternion(new T.Quaternion()));
 return Math.hypot(axis.x,axis.z)>.05?Math.atan2(axis.x,axis.z):h.yaw;
}
function gripFloor(h,x,z){return earth.height(x,z)+(h.kind==='stone'?h.q.sy:h.kind==='tree'&&!h.record.upright?.18*h.record.q.sx:0);}
function tickMecaGrip(v,dt){
 const g=v.grip;if(!g?.equipped)return;
 v.visual.claw.grip.getWorldPosition(mecaGripPoint);
 if(!g.held&&g.target===0&&g.opening>.001&&g.opening<=.82)captureMecaGrip(v,mecaGripPoint);
 const h=g.held;if(!h)return;
 if(g.target===1&&!h.drop&&g.opening>.72){
  h.node.getWorldPosition(mecaGripOrigin);
  const x=mecaGripOrigin.x,z=mecaGripOrigin.z;
  if(gripFree(v,{...h,yaw:releaseGripYaw(h)},x,z)){h.drop=true;h.dropAt=mecaGripOrigin.clone();h.vy=0;h.yaw=releaseGripYaw(h);h.dropQ=new T.Quaternion().setFromEuler(new T.Euler(h.kind==='tree'&&!h.record.upright?Math.PI/2:0,h.yaw,0,'YXZ'));}
  else{g.toggle();v.gripNoticeUntil=last+1800;uiText(el('operationInfo'),'Mova a carga para um local livre antes de soltar.');}
 }
 if(h.drop){
  const p=h.dropAt,ground=gripFloor(h,p.x,p.z);h.vy-=9.8*dt;p.y=Math.max(ground,p.y+h.vy*dt);setGripWorld(h,p);const q=h.node.getWorldQuaternion(new T.Quaternion());q.slerp(h.dropQ,p.y<=ground+1e-6?1:Math.min(1,dt*6));setGripRotation(h,q);
  if(p.y<=ground+1e-6){
   if(h.kind==='tree'){sandboxTrees.drop(h.id,p.x,p.z,h.yaw,h.record.upright);h.node.removeFromParent();h.node.children[0]?.dispose();}
   else if(h.kind==='stone')env.dropStone(h.id,p.x,p.z);
   else garageMove(h.id,{x:p.x,z:p.z,yaw:h.yaw});
   g.release();save();
  }
  return;
 }
 const target=gripTarget(v,h),goal=target.position,floor=Math.max(gripFloor(h,goal.x,goal.z),earth.height(goal.x,goal.z)-target.bounds.min.y);
 // Restrict the cargo to the ground and map boundary; hold if a solid is
 // in the way. The arm remains controllable so the player can lift away.
 if(world.idx(Math.round(goal.x),Math.round(goal.z))<0)return;
 goal.y=Math.max(goal.y,floor);
 if(h.settle>0){h.node.getWorldPosition(mecaGripOrigin);const alpha=Math.min(1,dt/Math.max(dt,h.settle));goal.lerpVectors(mecaGripOrigin,goal,alpha);h.settle=Math.max(0,h.settle-dt);}
 h.bounds=target.bounds;setGripWorld(h,goal);setGripRotation(h,target.orientation);
}
// Forestry contact: test the actual exposed disc against standing trunk
// segments around its world position. No structure, vehicle or foliage hit.
const sawCenter=new T.Vector3(),sawA=new T.Vector3(),sawB=new T.Vector3(),sawHitPoint=new T.Vector3(),sawInverse=new T.Matrix4();
function tickMecaSaw(v,dt){
 const saw=v.grip.saw,model=v.visual.saw;
 if(!isSandbox||v.grip.attachment!=='saw'||!saw.active||saw.speed<.72||v.controller.jumping){saw.contact(null,dt);model.chips(null,dt);return;}
 model.disc.updateWorldMatrix(true,false);model.disc.getWorldPosition(sawCenter);sawInverse.copy(model.disc.matrixWorld).invert();
 const r=MECA_SAW.radius+.45;let target=null,hit=null;
 for(let z=Math.floor(sawCenter.z-r);z<=Math.ceil(sawCenter.z+r);z++)for(let x=Math.floor(sawCenter.x-r);x<=Math.ceil(sawCenter.x+r);x++){
  const q=sandboxTrees.standing.get(world.idx(x,z));if(!q||sandboxTrees.isFallen(q.id)||!env.treePresent(q))continue;
  const y=earth.height(q.x,q.z);
  sawA.set(q.x,y+.08,q.z).applyMatrix4(sawInverse);sawB.set(q.x,y+Math.max(.12,q.sy*.85),q.z).applyMatrix4(sawInverse);
  const c=sawContact(sawA,sawB,q.r);
  if(c&&(!hit||c.score<hit.score)){hit=c;target=q;}
 }
 if(!target){saw.contact(null,dt);model.chips(null,dt);return;}
 model.disc.localToWorld(sawHitPoint.set(hit.x,hit.y,hit.z));model.chips(sawHitPoint,dt,perfMode==='economy');
 if(saw.contact(target.id,dt)){
  const yaw=Math.atan2(target.x-sawCenter.x,target.z-sawCenter.z);
  if(sandboxTrees.cut(target.id,yaw,env.treePresent)){env.refreshAgriculture({x:target.i,z:target.j,width:1,depth:1});save();}
 }
}
function toggleMecaSawEquip(){
 const v=aux;if(v?.id!=='meca'||v.controller.jumping||v.grip.held)return;
 v.grip.equipSaw(v.grip.attachment!=='saw');drawAux(v,0,0);syncMeca();setQuickMenu(false);save();
}
function toggleMecaEquip(){
 const v=aux;if(v?.id!=='meca'||v.controller.jumping||v.grip.held)return;
 v.grip.equip(!v.grip.equipped);drawAux(v,0,0);syncMeca();setQuickMenu(false);save();
}
function toggleMecaGrip(){
 const v=aux;if(v?.id!=='meca'||v.controller.jumping||v.grip.held?.drop)return;
 if(v.grip.attachment==='saw'){v.grip.saw.toggle();syncMeca();return;}if(!v.grip.equipped)return;
 // Before opening, require ground space for the actual payload.
 if(v.grip.held&&v.grip.target===0){
  const h=v.grip.held;h.node.getWorldPosition(mecaGripOrigin);
  if(!gripFree(v,{...h,yaw:releaseGripYaw(h)},mecaGripOrigin.x,mecaGripOrigin.z)){v.gripNoticeUntil=last+1800;exitNotice='Posicione a carga em um espaço livre.';exitNoticeUntil=last+2500;syncMeca();return;}
 }
 v.grip.toggle();syncMeca();
}
function mecaJump(){
 if(aux?.id!=='meca'||panel.open||fleetDamage?.broken('meca')||aux.grip?.held)return;
 if(aux.controller.requestJump()){drivingTouch.reset();keys.clear();setQuickMenu(false);syncMeca();}
}
function parkMeca(anchor,old){
 let p=old&&[old.x,old.z,old.yaw].every(Number.isFinite)&&world.idx(Math.round(old.x),Math.round(old.z))>=0?{x:old.x,z:old.z,yaw:old.yaw}:null;
 for(let d=7;!p&&d<=46;d++)for(let z=-d;!p&&z<=d;z++)for(let x=-d;!p&&x<=d;x++){
  if(Math.max(Math.abs(x),Math.abs(z))!==d)continue;
  const q={x:Math.round(anchor.x+x),z:Math.round(anchor.z+z),yaw:0};if(!garageContains(garageSite,q.x,q.z,3)&&mecaClear(q))p=q;
 }
 if(!p)return false;
 const v=campAux.meca={id:'meca',spec:MECA,pose:p,visual:createMeca(scene),grip:createMecaArms(old?.grip),controller:createMecaDrive(p,mecaClear,mecaSurface,mecaAirClear)};
 v.pose=v.controller.pose;drawAux(v,0,0);return true;
}
function syncMeca(){
 const v=aux;if(v?.id!=='meca')return;
 const f=v.controller.frame();
 const phase=f.jump==='charge'?'CARREGANDO':f.jump==='air'?'EM VOO':f.jump==='land'?'ATERRISSAGEM':f.walking?'MARCHA':'ESTÁVEL';
 const jumpButton=el('mecaJump');jumpButton.disabled=!!f.jump||!!v.grip.held;jumpButton.style.setProperty('--charge',((f.charge??0)*100).toFixed(0)+'%');
 uiText(el('mecaJumpLabel'),f.jump==='charge'?'Carregando '+Math.round(f.charge*100)+'%':f.jump==='air'?'Em voo':f.jump==='land'?'Aterrissando':'Superpulo');
 el('mecaWrist').hidden=!v.grip.attachment;el('mecaWrist').disabled=!!f.jump||!!v.grip.held?.drop;uiText(el('mecaWrist'),v.grip.wristMode?'Voltar braço':'Girar punho');uiText(el('mecaRightLabel'),v.grip.wristMode?'Punho':'Braço D');
 el('mecaGrip').hidden=!v.grip.attachment;el('mecaGrip').disabled=!!f.jump||!!v.grip.held?.drop;
 uiText(el('mecaGrip'),v.grip.attachment==='saw'?(v.grip.saw.active?'Parar serra':'Ligar serra'):last<(v.gripNoticeUntil??0)?'Local bloqueado':v.grip.held?.drop?'Soltando':v.grip.target===1?'Fechar garra':'Abrir garra');
 el('mecaSawEquip').disabled=el('mecaEquip').disabled=!!v.grip.held||!!f.jump;uiText(el('mecaSawEquip'),v.grip.attachment==='saw'?'Retirar serra':'Equipar serra');uiText(el('mecaEquip'),v.grip.equipped?'Retirar garra':'Equipar garra');
 uiText(el('operationInfo'),phase+' · '+(v.grip.held?gripName(v.grip.held):v.grip.equipped?'Garra G-01':v.grip.attachment==='saw'?'Serra S-01':'Engates livres')+' · SET7 M-01');
 const visor=el('mecaVisor');visor.hidden=!tractorCam?.first;
 uiText(el('mecaSpeed'),String(Math.round(Math.abs(v.pose.speed)*3.6)).padStart(2,'0'));
 uiText(el('mecaStep'),phase);
}
function drawAux(v,dt,travel){
 if(v.id==='meca'){v.controller??=createMecaDrive(v.pose,mecaClear,mecaSurface,mecaAirClear);v.pose=v.controller.pose;v.visual.render(v.pose,v.controller.frame(),v.grip,(x,z)=>earth.height(x,z));return;}
 if(v.id==='backhoe'){drawBackhoe(v,travel);return;}
 if(v.id==='excavator'){v.visual.render({...v.pose,...batGround(v.pose)},v.arm,v.controller?.travel);return;}
 if(v.id==='grader'){v.visual.render({...v.pose,...motorGraderGround(v.pose),down:v.down,angle:v.angle},dt,travel);return;}
 if(v.id==='utv'){v.visual.render(v.pose.rigid?v.pose:gradeTractor(v.pose,null));return;}
 if(v.id==='bike'){v.visual.render(v.pose.bikePhysics?v.pose:gradeTractor(v.pose,null),travel,v.controller?.lean??0);return;}
 v.visual.render({...gradeTractor(v.pose,v.id),tool:v.tool,down:v.down,dt:dt||.12,travel});
}
async function startAux(id){
 if(fleetGuard(id))return;
 const v=campAux[id];
 if(!v||!campOwned(id)||isCampaign&&!campNearVehicle(id))return;
 if(mode!=='map'){leave();if(mode!=='map')return;}
 if(id==='meca'){
  closePanel();setMark(false);storeView();aux=v;v.controller=createMecaDrive(v.pose,(p,old)=>{if(!cargoMoveAllowed(v,p,old))return false;fellVehicleTrees('meca',old,p);return mecaClear(p,old);},mecaSurface,mecaAirClear);
  v.pose=v.controller.pose;enter(id,v.spec.name);drawAux(v,0,0);beginTractorView();syncMeca();return;
 }
 if(id==='backhoe'){
  closePanel();setMark(false);storeView();aux=v;
  v.station=v.joints.legs>.001||!rearTransport(v.joints)?'rear':'front';v.legTarget=v.joints.legs>.001?1:0;v.legNotice='';if(v.station==='rear'&&!v.legTarget)deployBackhoe(v);v.parking=false;v.credit=0;
  v.controller=createTractorDrive(v.pose,(x,z,yaw)=>{const next={x,z,yaw};fellVehicleTrees('backhoe',v.pose,next);return backhoeClear(next,v.pose);},{forward:4.6,reverse:2,wheelbase:1.79,steeringLimit:.67,neutralBrake:18});
  v.pose=v.controller.pose;enter(id,v.spec.name);drawBackhoe(v);syncBackhoe();beginTractorView();return;
 }
 if(id==='excavator'){
  closePanel();setMark(false);storeView();aux=v;v.working=true;v.goal=null;v.noticeTime=0;resetExcInputs();
  v.controller=createExcavatorDrive(v.pose,candidate=>{
   fellVehicleTrees('excavator',v.pose,candidate);if(!excavatorClear(candidate,v.pose))return false;
   const gap=pose=>excavatorContactGap(excavatorEdge({...pose,...batGround(pose)},v.arm),earth.height);
   // The tracks may move with the arm, but cannot push a buried bucket
   // farther into solid ground. Lifting or moving away always remains possible.
   return gap(candidate)>=Math.min(-.23,gap(v.pose))-.002;
  });v.pose=v.controller.pose;
  enter(id,v.spec.name);implement.hidden=false;drawAux(v,0,0);syncExc();beginTractorView();return;
 }
 if(id==='grader'){
  closePanel();setMark(false);storeView();aux=v;v.down=false;v.pass=v.engage=0;v.gradePrev={...v.pose};v.moved=v.paved=false;
  v.controller=createTractorDrive(v.pose,(x,z,yaw)=>{const next={x,z,yaw};fellVehicleTrees('grader',v.pose,next);return graderClear(next);},{forward:4,reverse:1.6,wheelbase:3.65,steeringLimit:.64,neutralBrake:12,
   afterMove(p,ds){
    if(!v.down||v.engage<.24||ds<=0){v.gradePrev={...p};v.pass=0;return;}
    v.pass+=ds;if(v.pass<.12)return;const distance=v.pass;v.pass=0;
    let paved=0;
    v.moved=gradePass(earth,p,v.angle,targets=>{
     if(sandboxRoads&&v.angle===1)paved=sandboxRoads.work(targets,roadBuildAllowed,distance);
    },{previous:v.gradePrev,budget:Math.max(2,Math.round(distance*18)),support:motorGraderGround(p)})>0;
    v.gradePrev={...p};
    v.paved=paved>0;
   }});
  v.pose=v.controller.pose;enter(id,v.spec.name);el('auxTool').hidden=implement.hidden=false;
  drawAux(v,0,0);syncAux();beginTractorView();return;
 }
 if(id==='utv'){
  if(bikeLoading)return;bikeLoading=true;
  try{
   const api=await import('./raptor-rigidbody-001.js?v=008');
   await api.initRaptorRigid();if(mode!=='map')return;
   const traffic=(x,z,yaw)=>{
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const parked=[['tractor',campOwned('tractor')?tractorPose:null],['compact',compactHaul?.pose],['truck',haul?.pose],['raptor',ownsRaptor()?raptorDrive?.state:null],['combine',lastManualCombine],['plane',planeState?.ground?planeState:null],...Object.entries(campAux).filter(([k])=>k!=='utv').map(([k,m])=>[k,m.pose])];
    return [[0,0],[-.88,1.38],[.88,1.38],[-.88,-1.38],[.88,-1.38]].some(([a,b])=>{
     const u=x+a*c+b*s,w=z-a*s+b*c;
     return parked.some(([k,p])=>vehicleCovers(k,p,u,w,.08))||trailerOccupies(compactHaul?.trailer,u,w,.08)||compactRack?.ownOccupies(u,w)||largeRack?.ownOccupies(u,w)||!!demolition?.blocks(u,w,.12);
    });
   };
   const core=api.createRaptorRigid(utvLand,v.pose,'4H',loopCourse()&&useRigidRaptor?raptorSteelDeck(loopCourse(),true):null,{...UTV,traffic});
   v.controller={pose:core.state,step:core.step,recover:core.recover,parkPose:()=>core.snapshot().pose,relocate:core.relocate,dispose:core.dispose};
   v.pose=core.state;aux=v;setMark(false);closePanel();storeView();enter('utv',v.spec.name);drawAux(v,0,0);syncAux();beginTractorView();
  }catch(error){console.warn('Física do UTV indisponível.',error);announce('Não foi possível iniciar a física do UTV. Tente novamente.');}
  finally{bikeLoading=false;}
  return;
 }
 if(id==='bike'){
  if(bikeLoading)return;bikeLoading=true;
  const own=(a,b)=>
   [['tractor',campOwned('tractor')?tractorPose:null],['compact',compactHaul?.pose],
    ['truck',haul?.pose],['combine',lastManualCombine],['plane',planeState?.ground?planeState:null],
    ['raptor',ownsRaptor()?raptorDrive?.state:null],
    ...Object.entries(campAux).filter(([k])=>k!=='bike').map(([k,m])=>[k,m.pose])]
   .some(([kind,p])=>vehicleCovers(kind,p,a,b,.11))||trailerOccupies(compactHaul?.trailer,a,b,.05)||
    compactRack?.ownOccupies(a,b)||largeRack?.ownOccupies(a,b);
  const clear=(x,z,yaw)=>trailBikeClear(world,x,z,yaw,own);
  const traffic=(x,z,yaw)=>{
   const sn=Math.sin(yaw),cs=Math.cos(yaw);
   for(const [dx,dz] of [[0,0],[0,.81],[0,-.69],[-.18,.24],[.18,.24]]){
    if(own(x+dx*cs+dz*sn,z-dx*sn+dz*cs))return true;
   }
   return false;
  };
  try{
   const physics=await import('./trail-bike-rigid-001.js?v=003');
   await physics.initTrailBikeRigid();
   if(mode!=='map')return;
   v.controller=physics.createTrailBikeRigid(bikeLand??raptorLand,v.pose,{deck:loopCourse()&&useRigidRaptor?raptorSteelDeck(loopCourse(),true):null,
    traffic,terrainRevision:()=>earth.revision});
  }catch(error){
   console.warn('Física de corpo rígido da moto indisponível.',error);
   if(mode!=='map')return;
   v.controller=createTrailBikeDrive(v.pose,clear);
  }finally{bikeLoading=false;}
  closePanel();setMark(false);storeView();aux=v;v.pose=v.controller.pose;
  enter('bike',v.spec.name);v.visual.setOccupied(true);drawAux(v,.04,0);syncAux();beginTractorView();return;
 }
 closePanel();setMark(false);storeView();aux=v;aux.down=false;
 v.traction=createMudTraction(mudPatches,id==='tracked'?'raptor':'tractor');
 v.controller=createTractorDrive(v.pose,(x,z,yaw)=>{fellVehicleTrees(v.id,v.pose,{x,z,yaw});return canTractor(x,z,yaw,v.id==='tracked'&&isSandbox,v.id)&&(isSandbox||!largeRack?.movementBlock({x,z,yaw},v.pose))&&
  (isSandbox||![compactHaul?.pose,compactHaul?.trailer,lastManualCombine,haul?.pose,raptorDrive?.state,...Object.values(campAux).filter(a=>a!==v).map(a=>a.pose)].some(o=>o&&Math.hypot(x-o.x,z-o.z)<1.64));},
  {forward:v.spec.power,reverse:1.85,wheelbase:v.id==='tracked'?1.22:1.05,steeringLimit:.7,neutralBrake:15,beforeMove:(a,b,s)=>sandboxTrees?((v.id==='tracked'?trackedImpact(a,b,s):fleetImpact(a,b,s,v.id))&&towStep(a,b)):true,
   afterMove(p,travel){
    if(!v.down||travel<=0)return;
    const dx=Math.sin(p.yaw),dz=Math.cos(p.yaw),offset=-1.26*v.spec.scale,span=v.spec.width;
    if(isCampaign){
     const worked=farm.work(starterId,v.tool,p.x,p.z,dx,dz,{offset,halfWidth:span});
     compactDirty||=!!worked.changed;
     return;
    }
    if(isSandbox){noteFreeWork(farm.manualWork(v.tool,p.x,p.z,dx,dz,{offset,halfWidth:span}));return;}
    // A wide implement may straddle adjacent fields in the Laboratory.
    const plots=new Set();
    for(const cross of [-span,-span*.5,0,span*.5,span]){
     const plot=farm.at(Math.round(p.x+dx*offset-dz*cross),Math.round(p.z+dz*offset+dx*cross));
     if(plot)plots.add(plot.id);
    }
    for(const field of plots){
     const worked=farm.work(field,v.tool,p.x,p.z,dx,dz,{offset,halfWidth:span});
     compactDirty||=!!worked.changed;
    }
   }});
 v.pose=v.controller.pose;
 enter(id,v.spec.name);el('auxTool').hidden=implement.hidden=false;
 syncAux();drawAux(v,.04,0);beginTractorView();
}
function syncAux(note=''){
 if(aux.id==='grader'){
  uiText(implement,aux.down?'Levantar lâmina':'Baixar lâmina');
  implement.setAttribute('aria-pressed',String(aux.down));
  uiText(el('auxTool'),'Lâmina: '+['esquerda','reta','direita'][aux.angle]);
  uiText(el('operationInfo'),note||(aux.down?(isSandbox&&aux.angle===1?(aux.paved?'Estrada de terra · solo compactado':'Avance devagar em solo livre · lâmina reta'):(aux.moved?'Nivelando · terra redistribuída':'Avance devagar sobre um desnível')):'Baixe a lâmina para nivelar. Toque no ângulo pra mudar o lado.'));
  return;
 }
 if(aux.id==='utv'){
  const p=aux.pose;bikeRecover().hidden=isSandbox||!(p.rigid?.up<.55||p.stuck);uiText(bikeRecover(),'Recuperar UTV');
  uiText(el('operationInfo'),Math.round(raptorKmh(p.speed))+' km/h · '+p.gear+' · '+p.note);return;
 }
 if(aux.id==='bike'){
  uiText(bikeRecover(),'Recuperar moto');const p=aux.pose;
  bikeRecover().hidden=isSandbox||!p.fallen;
  uiText(el('operationInfo'),(p.bikePhysics?Math.round(raptorKmh(p.speed)):Math.round(Math.abs(p.speed)*13))+' km/h · '+
   (p.fallen?'Moto caída':p.airborne?'No ar':p.bikePhysics?'Trilha':'Física clássica'));return;
 }
 const name=aux.tool==='seed'?'Semeadeira':'Arado';
 uiText(el('auxTool'),'Trocar: '+name);
 uiText(implement,(aux.down?'Levantar ':'Baixar ')+name.toLowerCase());
 implement.setAttribute('aria-pressed',String(aux.down));
 uiText(el('operationInfo'),note||name+' · '+(aux.id==='tracked'?5:3)+' fileiras · '+(aux.down?'Implemento trabalhando':'Implemento levantado'));
}
function toggleAux(){if(!aux||['bike','utv','meca'].includes(aux.id))return;if(towing.cable){uiText(el('operationInfo'),'Solte o cabo antes de baixar o implemento.');return;}if(aux.id==='backhoe'){scoopBackhoe(aux);return;}if(aux.id==='excavator'){toggleExc();return;}aux.down=!aux.down;if(aux.id==='grader'){aux.pass=aux.engage=0;aux.moved=false;}syncAux();}
function swapAuxTool(){
 if(!aux||['bike','utv','meca'].includes(aux.id))return;
 if(aux.id==='backhoe'){if(aux.station==='rear')aux.parking=true;return;}
 if(aux.id==='excavator'){prepExc();return;}
 if(aux.id==='grader'){aux.angle=(aux.angle+1)%3;syncAux();return;}
 if(aux.down||Math.abs(aux.pose.speed??0)>.24){syncAux('Pare e levante o implemento para trocar.');return;}
 aux.tool=aux.tool==='plow'?'seed':'plow';drawAux(aux,.1,0);syncAux();save();
}
function moveAux(dt,dirs){
 const v=aux;if(v.id==='backhoe'){driveBackhoe(v,dt,dirs);return;}if(v.id==='excavator'){driveExc(v,dt,dirs);return;}
 const {throttle,turn}=vehicleAxes(dirs,drivingTouch.state);
 if(v.id==='meca'){
  mecaSupportTargets=fleetTargets('meca').filter(t=>Math.hypot(t.pose.x-v.pose.x,t.pose.z-v.pose.z)<6);
  try{v.controller.update(dt,v.grip.held?.drop?0:throttle,turn);}finally{mecaSupportTargets=null;}
  const h=v.grip.held,previous=h&&!h.drop?{...v.grip.arms[1]}:null,previousWrist=previous?{...v.grip.wrist}:null;
  v.grip.update(dt,[mecaLeft.state,mecaRight.state],v.controller.jumping||!!h?.drop);
  v.pose=v.controller.pose;drawAux(v,dt,0);
  if(previous){
   const t=gripTarget(v,h);
   h.node.getWorldPosition(mecaGripOrigin);
   if(cargoAllowed(h,mecaGripOrigin)&&!cargoAllowed({...h,bounds:t.bounds},t.position)){Object.assign(v.grip.arms[1],previous);Object.assign(v.grip.wrist,previousWrist);drawAux(v,0,0);}
  }
  tickMecaGrip(v,dt);tickMecaSaw(v,dt);syncMeca();applyTractorCamera(dt);return;
 }
 if(v.id==='grader'){
  v.engage=v.down?v.engage+dt:0;
  const travel=v.controller.update(dt,v.down&&throttle>0?throttle*.46:throttle,turn);
  v.pose=v.controller.pose;drawAux(v,dt,travel);syncAux();applyTractorCamera(dt);return;
 }
 if(v.id==='utv'){
  const touch=drivingTouch.state,gas=touch.throttleHeld?touch.throttle:Number(dirs.has('up'));
  const p=v.pose,{throttle,brake,reverse}=raptorPedals.sample(dt,{gas,brake:Math.max(touch.brake,Number(dirs.has('down'))),speed:p.speed,grounded:!p.airborne&&p.rigid.up>.45});
  drivingTouch.showReverse(reverse);
  v.controller.step(dt,throttle,turn,{brake});v.pose=v.controller.pose;
  drawAux(v,dt,0);syncAux();applyTractorCamera(dt);return;
 }
 if(v.id==='bike'){
  const mud=roadMudAt(mudPatches,v.pose.x,v.pose.z)?.strength??0;
  const travel=v.controller.update(dt,throttle*(v.pose.bikePhysics?1:1-mud*.27),turn);
  v.pose=v.controller.pose;drawAux(v,dt,travel);syncAux();applyTractorCamera(dt);return;
 }
 const grip=v.traction.step(v.pose,dt,throttle);
 // The tracked version keeps working traction on soft ground at lower travel speed.
 const power=v.id==='tracked'&&throttle?Math.sign(throttle)*Math.max(Math.abs(grip.throttle),Math.abs(throttle)*.48):grip.throttle;
 const travel=v.controller.update(dt,power*(towing.cable?.target?.drag??1),turn);
 v.pose=v.controller.pose;
 drawAux(v,dt,travel+grip.spin*Math.sign(throttle));applyTractorCamera(dt);
}

function campVehiclePose(id){
 if(id==='tractor')return tractorPose;
 if(id==='truck')return haul?.pose;
 if(id==='plane')return planeState;
 if(id==='raptor')return raptorDrive?.state;
 return campAux[id]?.pose;
}
function campStart(id){
 if(id==='compact')return startCompact();
 if(id==='combine')return startDrive(lastManualCombine?.id??starterId,'harvest');
 if(id==='tractor')startTractor();
 else if(id==='truck')startHaul();
 else if(id==='plane')startPlane();
 else if(id==='raptor')startRaptor();
 else return startAux(id);
}
function campNearVehicle(id){return !!walk&&vehicleDistance(id,campVehiclePose(id),walk.x,walk.z)<=1.1;}
// Only actual world bodies participate. A locked display is solid but not boardable.
function walkingVehicles(){
 const list=[];
 const add=(id,pose,root,owned=true,canBoard=true)=>{
  if(!pose||!root?.visible||!Number.isFinite(pose.x)||!Number.isFinite(pose.z))return;
  const available=owned&&canBoard&&!garage?.stored(id)&&
   !(campAux.meca?.grip?.held?.kind==='vehicle'&&campAux.meca.grip.held.id===id)&&
   Math.abs(pose.speed??0)<.35&&!pose.airborne&&!pose.recovering;
  const broken=!!fleetDamage?.broken(id);
  // A destroyed vehicle is still visible and solid. Offer its existing repair
  // action instead of silently hiding the proximity button on the player.
  list.push({id,pose,boardable:available&&!broken,repairable:available&&broken&&isSandbox&&!saveLocked});
 };
 const helperBusy=helpers?.activeId!=null||helpers?.itineraryRunning;
 const displayed=r=>r&&({x:r.position.x,z:r.position.z,yaw:r.rotation.y});
 add('tractor',helperBusy?displayed(tractor?.root):tractorDrive?.pose??tractorPose,tractor?.root,campOwned('tractor'),!helperBusy);
 add('compact',compactHaul?.pose??campDisplay,compactMesh?.root,!isCampaign||!!campaign?.state().tractor,!!compactHaul?.pose);
 add('truck',haul?.pose,truckMesh?.root,campOwned('truck'),!haul?.active);
 add('raptor',raptorDrive?.state,raptorMesh?.root,!!ownsRaptor());
 if(planeState?.ground)add('plane',planeState,planeMesh?.root,campOwned('plane'),!planeState.recovery);
 add('combine',lastManualCombine,parkedManual?.visual?.root,!isCampaign||!!campaign?.state().combine,!!farm.get(lastManualCombine?.id));
 if(helperCombine)add('combine',displayed(helperCombine.root),helperCombine.root,true,false);
 for(const [id,v] of Object.entries(campAux))add(id,v.pose,v.visual.root,campOwned(id));
 return list;
}
function campWalkVehicle(){
 if(!walk)return null;
 return nearbyBoardable(walkingVehicles(),walk.x,walk.z)?.id??null;
}
let quickNoticeUntil=0;
function vehicleQuickNotice(message){
 if(!message)return;
 const n=el('vehicleQuickNotice');uiText(n,message);n.hidden=false;quickNoticeUntil=last+2800;
}
function detachableOptions(){
 const options=[];
 if(mode==='compact'){
  if(compactHaul?.attached)options.push({kind:'compact',name:'Carretinha'});
  else if(compactRack?.attached)options.push({kind:'compact',name:IMPLEMENTS[compactRack.attached].name});
 }else if(mode==='tractor'){
  if(largeRack?.attached)options.push({kind:'large',name:IMPLEMENTS[largeRack.attached].name});
  if(earth?.mounted)options.push({kind:'loader',name:'Pá'});
 }else if(mode==='meca'&&aux?.grip.attachment){
  options.push({kind:'meca',name:aux.grip.attachment==='saw'?'Serra':'Garra'});
 }
 return options;
}
function updateBoardButton(){
 const b=el('boardVehicle'),detach=el('quickDetach'),loader=el('quickDetachLoader');
 const driving=mode!=='map'&&mode!=='walk'&&!panel.open;
 const interaction=mode==='walk'&&walk&&!panel.open&&document.body.dataset.menuOpen!=='true'?nearbyBoardable(walkingVehicles(),walk.x,walk.z,.85,true):null;
 b.hidden=!interaction&&!driving;
 if(driving){
  uiText(el('boardVehicleLabel'),'Sair');b.setAttribute('aria-label','Sair do veículo');b.title='Sair do veículo';
 }else if(interaction){
  const action=interaction.repairable?'Reparar':'Entrar',name=garageName(interaction.id);
  uiText(el('boardVehicleLabel'),action);b.setAttribute('aria-label',action+': '+name);b.title=action+': '+name;
 }
 const options=driving?detachableOptions():[];
 detach.hidden=!options.length;loader.hidden=options.length<2;
 if(options.length){
  const name=options[0].name;uiText(el('quickDetachLabel'),'Soltar '+name.toLowerCase());detach.setAttribute('aria-label','Desengatar '+name);detach.title='Desengatar '+name;
 }
 if(last>=quickNoticeUntil)el('vehicleQuickNotice').hidden=true;
}
function boardNearbyVehicle(){
 if(panel.open||mode==='map')return;
 if(mode!=='walk'){
  const before=mode;exitOperation();
  if(mode===before)vehicleQuickNotice(exitNoticeUntil>last?exitNotice:el('operationInfo').textContent);
  updateBoardButton();return;
 }
 if(!walk)return;
 const interaction=nearbyBoardable(walkingVehicles(),walk.x,walk.z,.85,true);if(!interaction)return;
 const id=interaction.id;
 if(interaction.repairable){
  // Sandbox repairs are free, as in the Vehicles repair menu. No relocation
  // or resetting cargo, terrain or arm geometry/state; repaired chassis can
  // be boarded on the next tap.
  if(fleetDamage?.repair(id)){syncFleetDamage();save();vehicleQuickNotice(garageName(id)+' reparado. Toque em Entrar.');}
  updateBoardButton();return;
 }
 walkingTouch.reset();keys.clear();handActive=false;campStart(id);
 updateBoardButton();
}
function quickDetach(index=0){
 if(panel.open)return;
 const option=detachableOptions()[index];if(!option)return;
 if(option.kind==='compact'){
  if(Math.abs(compactHaul.pose.speed??0)>.24||compactTipTime>0){vehicleQuickNotice('Pare o trator antes de desengatar.');return;}
  if(compactRack.attached&&compactRack.lowered)compactRack.raise();
  smallHitch();vehicleQuickNotice(el('operationInfo').textContent);
 }else if(option.kind==='large'){
  if(Math.abs(tractorDrive.pose.speed??0)>.24){vehicleQuickNotice('Pare o trator antes de desengatar.');return;}
  if(towing.cable){vehicleQuickNotice('Solte o cabo antes de desengatar.');return;}
  if(largeRack.lowered)largeRack.raise();
  applyLargeHitch();vehicleQuickNotice(el('operationInfo').textContent);
 }else if(option.kind==='loader'){
  applyLoaderHitch();vehicleQuickNotice(el('operationInfo').textContent);
 }else if(option.kind==='meca'){
  if(aux.controller.jumping||aux.grip.held){vehicleQuickNotice('Aguarde o salto ou solte a carga antes de retirar o implemento.');return;}
  if(aux.grip.attachment==='saw')toggleMecaSawEquip();else toggleMecaEquip();
  vehicleQuickNotice(option.name+' retirada.');
 }
 updateBoardButton();
}
function walkingVehicleBlocked(x,z){
 if(walkingVehicles().some(v=>vehicleCovers(v.id,v.pose,x,z,.18)))return true;
 return !!(compactMesh?.cart?.visible&&trailerOccupies(compactHaul?.trailer,x,z,.18))||
   !!(compactTools?.root.visible&&compactRack?.ownOccupies(x,z))||!!(largeTools?.root.visible&&largeRack?.ownOccupies(x,z));
}
function pedestrianClear(x,z){return canWalk(x,z)&&!walkingVehicleBlocked(x,z);}
function safeWalkPose(p){
 if(pedestrianClear(p.x,p.z))return p;
 for(let r=.25;r<=8;r+=.25)for(let i=0;i<24;i++){
  const a=i*Math.PI/12,x=p.x+r*Math.cos(a),z=p.z+r*Math.sin(a);
  if(pedestrianClear(x,z))return {...p,x,z};
 }
 return p;
}
function campLocateVehicle(id){
 if(walk)leave();
 closePanel();const p=campVehiclePose(id);
 if(p)viewAt(p.x,p.z,9);
 announce(p?CAMP_FLEET[id].name+' no mapa. Use Caminhar e aproxime-se para entrar.':'Não há vaga de entrega neste ponto.',p?['Caminhar',()=>startWalk()]:null);
}
function campaignCatalog(note=''){
 if(!campNear(campSites.shop))return;
 const s=campaign.state();
 const list=vehicleScreen('Catálogo da concessionária',note||'Seu saldo: '+trialMoney(s.cash)+'. As máquinas ficam no mapa depois da compra.');
 for(const [id,d] of Object.entries(CAMP_FLEET)){
  if(campOwned(id)){vehicleCard(list,d.name,'Comprado · '+d.help,()=>campLocateVehicle(id));continue;}
  const label=d.name+' · '+trialMoney(d.price);
  const why=(!s.tractor?'Compre o trator pequeno primeiro. ':s.cash<d.price?'Faltam '+trialMoney(d.price-s.cash)+'. ':'')+d.help;
  vehicleCard(list,label,why,!saveLocked&&s.tractor&&s.cash>=d.price?()=>{
   if(!campNear(campSites.shop))return;
   const ok=campaign.buyVehicle(id,()=>prepareCampaignVehicle(id));
   if(ok)save();
   campaignCatalog(ok?d.name+' entregue. Veja a posição no mapa.':'Não encontrei espaço seguro para entregar '+d.name+'. Nenhum valor foi cobrado.');
  }:null);
 }
 panelBody.append(button('Voltar ao balcão',()=>campaignShop()));
}
function campToolsVisible(on){
 if(compactTools){compactTools.root.visible=on;if(compactTools.yard)compactTools.yard.visible=on;}
}
function campTractorSpace(a,b){
 return !(campHome&&(houseBlocks(campHome,a.x,a.z,true)||houseBlocks(campHome,b.x,b.z,true)))&&
  !farm.at(Math.round(a.x),Math.round(a.z))&&!farm.at(Math.round(b.x),Math.round(b.z))&&
  !compactRack.movementBlock(a)&&!compactRack.occupies(b.x,b.z)&&
  [campSites.mill,campSites.shop,campSites.market,campWalker,compactYard].every(q=>!q||
   (Math.hypot(a.x-q.x,a.z-q.z)>2&&Math.hypot(b.x-q.x,b.z-q.z)>2));
}
function campaignVehicles(){
 if(garageAlive()&&campNearGarage()){showGarage();return;}
 const s=campaign.state();
 if(campNear(campSites.shop)){campaignShop();return;}
 showPanel('Veículos');panel.dataset.vehicles='';
 lines(s.tractor?'Suas máquinas ficam no mapa. Aproxime-se a pé para entrar.':'Você ainda não tem veículos. Venda farinha no Mercado Agrícola para comprar o primeiro.');
 if(garageAlive())vehicleCard(vehicleGroup('Garagem'),'Garagem','Guardar ou retirar máquinas.',showGarage);
 const ids=Object.keys(CAMP_FLEET),owned=ids.filter(campOwned),shop=()=>campaignLocate('shop');
 if(s.tractor){
  const mine=vehicleGroup('Minhas máquinas'),near=campNear(compactHaul.pose,2.6);
  vehicleCard(mine,SET7_NAMES.compact,near?'Pronto para entrar.':'Mostrar posição no mapa',near?()=>startCompact():()=>campaignLocate('tractor'));
  if(s.combine)vehicleCard(mine,SET7_NAMES.combine,farm.get(starterId)?'Estacionada · aproxime-se a pé para entrar.':'Demarque e selecione um campo antes de cultivar.',farm.get(starterId)?(campNear(lastManualCombine,2.45)?()=>startDrive(starterId,'harvest'):()=>campaignLocate('combine')):campaignFields);
  for(const id of owned){
   const resume=id==='plane'&&planeState&&!planeState.ground;
   vehicleCard(mine,CAMP_FLEET[id].name,resume?'Retomar voo':CAMP_FLEET[id].help,()=>resume||campNearVehicle(id)?campStart(id):campLocateVehicle(id));
  }
 }
 if(s.tractor&&s.combine&&owned.length===ids.length)return;
 const sale=vehicleGroup('À venda na concessionária');
 if(!s.tractor)vehicleCard(sale,SET7_NAMES.compact,trialMoney(FIRST_TRACTOR_PRICE)+' · Primeira compra',shop);
 if(!s.combine)vehicleCard(sale,SET7_NAMES.combine,trialMoney(FIRST_COMBINE_PRICE)+(s.tractor?' · Ver concessionária':' · Libera depois do trator pequeno'),s.tractor?shop:null);
 for(const id of ids)if(!owned.includes(id))vehicleCard(sale,CAMP_FLEET[id].name,trialMoney(CAMP_FLEET[id].price)+(s.tractor?' · Ver concessionária':' · Libera depois do trator pequeno'),s.tractor?shop:null);
}

function viewAt(x,z,span=13){
 orbit.enabled=true;orbit.target.set(x,0,z);
 camera.position.set(x+span*.48,span,z+span*.63);camera.lookAt(orbit.target);orbit.update();
}
function goHome(){
 const p=farm.get(starterId)??farm.list()[0];
 if(p){const span=Math.max(9,Math.max(p.width,p.depth)/Math.min(1,camera.aspect))*1.25;viewAt(p.x+(p.width-1)/2,p.z+(p.depth-1)/2,span);}
 else viewAt(map.starter.x+3.5,map.starter.z+3.5);
}
const gestureGroundA=new T.Vector3(),gestureGroundB=new T.Vector3(),gestureOffset=new T.Vector3(),gestureSphere=new T.Spherical();
function groundAtScreen(x,y,out){
 const rect=renderer.domElement.getBoundingClientRect();
 pointer.set((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2);
 camera.updateMatrixWorld();ray.setFromCamera(pointer,camera);
 return ray.ray.intersectPlane(groundPlane,out);
}
function mapPoint(x,y){
 if(!groundAtScreen(x,y,hit))return null;
 const ix=Math.round(hit.x),iz=Math.round(hit.z);return world.idx(ix,iz)<0?null:{x:ix,z:iz};
}
function translateMap(delta){
 if(delta.length()>80)return;
 const dx=Math.max(0,Math.min(world.W-1,orbit.target.x+delta.x))-orbit.target.x,
  dz=Math.max(0,Math.min(world.H-1,orbit.target.z+delta.z))-orbit.target.z;
 orbit.target.x+=dx;orbit.target.z+=dz;camera.position.x+=dx;camera.position.z+=dz;orbit.update();
}
function panMap(before,after){
 const a=groundAtScreen(before.x,before.y,gestureGroundA),b=groundAtScreen(after.x,after.y,gestureGroundB);
 if(a&&b)translateMap(a.sub(b));
}
function transformMap(before,after,kind){
 const delta=gestureDelta(before,after,kind);if(!delta)return;
 const anchor=kind==='navigate'?groundAtScreen(before.x,before.y,gestureGroundA):null;
 gestureSphere.setFromVector3(gestureOffset.copy(camera.position).sub(orbit.target));
 gestureSphere.phi=Math.max(orbit.minPolarAngle,Math.min(orbit.maxPolarAngle,gestureSphere.phi+delta.phi));
 gestureSphere.theta+=delta.theta;
 gestureSphere.radius=Math.max(orbit.minDistance,Math.min(orbit.maxDistance,gestureSphere.radius*delta.zoom));
 camera.position.copy(orbit.target).add(gestureOffset.setFromSpherical(gestureSphere));orbit.update();
 if(anchor){const now=groundAtScreen(before.x,before.y,gestureGroundB);if(now)translateMap(anchor.sub(now));}
}
function setMark(on){
 if(on&&buildType)endLogisticsBuild();
 if(on)trialFocus=null;
 if(on)setQuickMenu(false);
 if(noticeUntil!==Infinity)hideNotice();marking=on;corner=null;draft=null;preview.visible=false;el('draft').hidden=true;el('fieldMarkGuide').hidden=!on;if(on)uiText(el('fieldMarkStep'),'1/2 · Toque no primeiro canto');
 el('mark').setAttribute('aria-pressed',String(on));
 uiText(hint,on?'Toque em dois cantos para demarcar o terreno.':defaultHint);
}
function inspectHolidayAt(x,z,r=1.4){
 const i=holiday?.near(x,z,r)??-1;if(i<0)return false;
 const info=holiday.inspect(i);
 showPanel(info.title);
 if(i<3){
  lines(info.message,info.hint,'Fragmentos encontrados: '+info.count+'/3');
  panelBody.append(button('Guardar recado',()=>{save();closePanel();}));save();
 }else if(info.opened){
  lines('A entrega chegou. Feliz Natal, Seti e toda a turma do FABRIK!','Que cada nova ideia encontre um caminho. Obrigado por construir esse mundo, um passo de cada vez. — Toff');
  if(holidayBadge)panelBody.append(button(holiday.badge?'Retirar a lembrança do MECA':'Levar uma lembrança para o MECA',()=>{
   holidayBadge.visible=holiday.toggleBadge();save();inspectHolidayAt(x,z,r);
  }));
  panelBody.append(button('Voltar à paisagem',closePanel));
 }else if(info.ready){
  lines('As três partes da estrela estão reunidas. O pacote finalmente pode ser aberto.');
  panelBody.append(button('Abrir a entrega especial',()=>{if(holiday.reveal()){save();holidayVisual.update(0,null);}inspectHolidayAt(x,z,r);}));
 }else{
  lines('A remessa aguarda os três fragmentos dourados. Você encontrou '+info.count+' de 3.','Os pequenos marcos da floresta guardam os recados.');
  panelBody.append(button('Continuar procurando',closePanel));
 }
 return true;
}
function setupHoliday(saved){
 if(!isSandbox)return;
 const free=(p,r)=>{
  const h=earth.height(p.x,p.z);
  for(const dx of [-r,0,r])for(const dz of [-r,0,r]){
   const x=p.x+dx,z=p.z+dz,i=world.idx(Math.round(x),Math.round(z));
   if(i<0||!canWalk(x,z)||farm.contains(i)||Math.abs(earth.height(x,z)-h)>.30||garageContains(garageSite,x,z,2)||fleetTargets().some(t=>t.contains(x,z))||onAirstrip(airstrip,x,z)||circuitAt(raptorCircuit,x,z).track)return false;
  }
  return true;
 };
 const sites=holidayLayout(world.W,world.H,map.spawn,free,saved?.sites);
 if(!sites)return;
 holiday=createHoliday(sites,saved);holidayVisual=createHolidayVisual(scene,holiday,earth.height);
 holidayBadge=addHolidayMecaDecoration(campAux.meca?.visual.body);if(holidayBadge)holidayBadge.visible=holiday.badge;
}
// Same catalogue and direction convention as FABRIK 3D, with Agro-native saves.
// Pedras, grama e arbustos não impedem a obra: somem sob a estrutura.
function structureCovers(x,z,r=0){
 if(garageSite&&!garageDestroyed&&garageContains(garageSite,x,z,r))return true;
 const mill=isCampaign?null:millTrial?.state().mill;
 if(!logistics?.owners.size&&!mill)return false;
 const X=Math.round(x),Z=Math.round(z);
 for(let b=Z-1;b<=Z+1;b++)for(let a=X-1;a<=X+1;a++){
  if(!logistics?.exists(world.idx(a,b))&&!(mill?.x===a&&mill?.z===b))continue;
  if(Math.hypot(Math.max(0,Math.abs(x-a)-.5),Math.max(0,Math.abs(z-b)-.5))<=r)return true;
 }
 return false;
}
const logisticsFree=i=>!logisticsBlock(i);
function logisticsBlock(i){
 if(i<0)return 'Fora do mapa.';
 if(farm.contains(i))return 'Há uma plantação aqui.';
 if(world.waterAt(i))return 'Há água aqui.';
 if(world.publicRoads.mask[i])return 'Há uma estrada aqui.';
 if(world.land[i]!=null||world.protectedCells.has(i))return 'Área reservada do mapa.';
 const {x,z}=world.coords(i);
 if(walkingVehicleBlocked(x,z))return 'Retire o veículo deste lugar.';
 if(sandboxTrees?.blocks(x,z,.5,env?.treePresent))return 'Há uma árvore ou tronco aqui. Derrube, retire ou escolha outro lugar.';
 if(world.agroSolids.has(i))return 'Já existe uma construção aqui.';
 return logisticsClear(i,x,z)?'':'Área indisponível: precisa ser plana e longe de outras construções.';
}
function logisticsClear(i,x,z){
 if(!farm.check({x,z,width:1,depth:1}).ok||worksBlocked(i,x,z)||campHome&&houseBlocks(campHome,x,z,true))return false;
 if([campSites?.mill,campSites?.shop,campSites?.market,...trialStops].some(q=>q&&Math.hypot(q.x-x,q.z-z)<1.5)||onAirstrip(airstrip,x,z))return false;
 if((riverTrial?.depth(x,z)??0)>.05)return false;
 const h=earth.height(x,z);
 return [[-.5,-.5],[-.5,.5],[.5,-.5],[.5,.5]].every(([dx,dz])=>Math.abs(earth.height(x+dx,z+dz)-h)<.12);
}
// O mesmo saldo paga veículos, encomendas e obras, em cada modo.
const wallet=()=>isCampaign?campaign:millTrial;
const pieceCost=id=>BUILD_COST[id]*(id==='tunnel'?2:1);
let buildMissing=0;
function removeLogistics(i){
 const r=logistics.remove(i,n=>wallet().receiveBonus(n)===n);
 if(!r.ok){lines(r.reason);return;}
 refreshLogisticsCells(r.used);closePanel();
 const text=r.back?'Removido. '+trialMoney(r.back)+' de volta.':'Removido.';
 if(buildType)uiText(el('logisticsNote'),text+' Toque em outra peça.');else announce(text);
}
const refundText=i=>{const n=logistics.refundOf(i);return n?' · devolve '+trialMoney(n):'';};
function openLogisticsBuild(){
 if(mode!=='map'||saveLocked)return;
 endLogisticsBuild();setMark(false);showPanel('Construção');
 lines('Escolha uma peça e marque o local no mapa. Saldo: '+trialMoney(wallet().state().cash)+'.','Mover e girar é grátis. Ao remover, você recebe de volta o que pagou.');
 const detail={belt:' · transportar produtos',split:' · dividir em duas saídas',merge:' · reunir duas linhas',tunnel:' · entrada e saída a 2–6 células',mill:' · trigo em farinha ou milho em fubá',press:' · canola em óleo',silo:' · armazenar grãos e alimentar esteiras',depot:' · armazenar produtos e alimentar esteiras'};
 const groups={'Transporte':['belt','split','merge','tunnel'],'Processamento':['mill','press'],'Armazenamento':['silo','depot']},placed=new Set(Object.values(groups).flat());
 const others=Object.keys(LOGISTICS).filter(id=>!placed.has(id));if(others.length)groups.Outros=others;
 for(const [title,ids] of Object.entries(groups)){
  const row=panelGroup(title);for(const id of ids)row.append(button(LOGISTICS[id]+' · '+trialMoney(pieceCost(id))+(id==='belt'?' por célula':id==='tunnel'?' o par':'')+(detail[id]??''),()=>beginLogisticsBuild(id)));
 }
 panelGroup('Editar').append(button('Mover ou girar estrutura',()=>beginLogisticsBuild('move')),button('Remover estrutura',()=>beginLogisticsBuild('remove')));
}
function beginLogisticsBuild(type){
 closePanel();setMark(false);setQuickMenu(false);buildType=type;buildMove=null;buildStart=null;buildPoints=[];buildPlan=null;
 el('logisticsBar').hidden=false;drawLogisticsDraft();
}
function beginLogisticsMove(i){
 beginLogisticsBuild('move');pickLogisticsMove(i);
}
function pickLogisticsMove(i){
 let id=logistics.owner(i),m=logistics.at(i);if(!m)return;
 if(m.type==='tunnel'&&m.role==='out'){id=m.link;m=logistics.at(id);}
 buildMove=id;buildDir=m.dir;buildFlip=m.flip;buildPoints=[world.coords(id)];drawLogisticsDraft();
}
function turnLogistics(){
 const type=buildMove===null?buildType:logistics.at(buildMove)?.type,p=buildPoints[0],dir=(buildDir+1)%4;
 if(p&&buildPoints.length===1&&type!=='belt'){
  const spots=turnOrigins(type,p,buildDir,buildFlip);
  const fits=q=>(buildMove===null?logistics.plan(type,[q],dir,buildFlip):logistics.planMove(buildMove,q,dir,buildFlip)).ok;
  buildPoints=[spots.find(fits)??spots[0]];
 }
 buildDir=dir;drawLogisticsDraft();
}
function endLogisticsBuild(){
 buildMove=null;buildType=null;buildStart=null;buildPoints=[];buildPlan=null;
 buildMissing=0;el('logisticsBar').hidden=true;logisticsView?.clearPreview();
}
function drawLogisticsDraft(){
 if(!buildType)return;
 buildMissing=0;
 const moving=buildType==='move',type=moving?logistics.at(buildMove)?.type:buildType;
 const label=moving?'Mover'+(type?' · '+LOGISTICS[type]:''):LOGISTICS[buildType]??'Remover';
 uiText(el('logisticsKind'),label);
 el('logisticsRotate').hidden=!['belt','split','merge','mill','press','silo','depot',...(moving?['tunnel']:[])].includes(type);
 el('logisticsMirror').hidden=!['split','merge','silo'].includes(type);
 uiText(el('logisticsConfirm'),moving?'Aplicar':'Construir');
 uiText(el('logisticsRotate'),'Girar '+['→','↓','←','↑'][buildDir]);
 el('logisticsConfirm').disabled=false;el('logisticsConfirm').hidden=buildType==='remove'||!buildPoints.length;
 if(buildType==='remove'){uiText(el('logisticsNote'),'Toque na peça que deseja remover.');return;}
 if(moving){
  if(!type){buildMove=null;buildPoints=[];uiText(el('logisticsNote'),'Toque na estrutura que deseja mover ou girar.');logisticsView.clearPreview();el('logisticsConfirm').hidden=true;return;}
  const m=logistics.at(buildMove),from=world.coords(buildMove),p=buildPoints[0];
  const same=p.x===from.x&&p.z===from.z&&buildDir===m.dir&&buildFlip===m.flip;
  buildPlan=logistics.planMove(buildMove,p,buildDir,buildFlip);
  el('logisticsConfirm').disabled=same||!buildPlan.ok;
  uiText(el('logisticsNote'),same?'Toque no novo lugar ou use Girar.':buildPlan.ok?'O conteúdo vai junto. Toque em Aplicar.':buildPlan.reason);
  logisticsView.showPreview(buildPlan.entries??[],buildPlan.ok,buildPoints);return;
 }
 if(!buildPoints.length){
  uiText(el('logisticsNote'),buildType==='belt'||buildType==='tunnel'?'1/2 · Toque no início.':'Toque na célula da estrutura.');
  logisticsView.clearPreview();return;
 }
 buildPlan=logistics.plan(buildType,buildPoints,buildDir,buildFlip);
 const price=buildPlan.ok?buildCost(buildPlan.entries):0,missing=Math.max(0,price-wallet().state().cash);
 buildMissing=missing&&price;
 el('logisticsConfirm').disabled=!buildPlan.ok||missing>0;
 const awaiting=buildType==='tunnel'&&buildPoints.length===1;
 el('logisticsConfirm').hidden=awaiting;
 uiText(el('logisticsNote'),awaiting?'2/2 · Toque na saída (2–6 células).':missing?'Custa '+trialMoney(price)+' · Faltam '+trialMoney(missing)+'.':buildPlan.ok?trialMoney(price)+' · '+(buildType==='belt'&&buildPoints.length===1?'2/2 · Toque no fim da linha ou confirme uma peça.':buildPlan.used.length+' células · Confirme para construir.') : buildPlan.reason);
 logisticsView.showPreview(buildPlan.entries??[],buildPlan.ok&&!missing,buildPoints);
}
function logisticsTap(p){
 if(buildType==='remove'){const i=world.idx(p.x,p.z);if(!logistics.at(i)){uiText(el('logisticsNote'),'Nenhuma peça aqui.');return;}inspectLogistics(i,true);return;}
 if(buildType==='move'&&buildMove===null){
  const i=world.idx(p.x,p.z);if(logistics.at(i))pickLogisticsMove(i);else uiText(el('logisticsNote'),'Nenhuma estrutura aqui.');return;
 }
 if(buildType==='belt'||buildType==='tunnel'){
  if(!buildStart||buildPoints.length>1){buildStart=p;buildPoints=[p];}
  else if(buildType==='tunnel')buildPoints=[buildStart,p];
  else {
   // The official FABRIK path planner, using a read-only Agro placement facade.
   const core={grid:world.grid,W:world.W,idx:world.idx,coords:world.coords,plan:(_type,x,z)=>({ok:logisticsFree(world.idx(x,z))}),previewBeltPath:path=>({ok:logistics.plan('belt',path,buildDir).ok,tunnels:[]}),canConnectOutput:()=>false,canConnectInput:()=>false};
   buildPoints=planBeltRoute(core,[buildStart],p,true);
  }
 }else buildPoints=[p];
 drawLogisticsDraft();
}
function refreshLogisticsCells(cells){
 for(const i of cells){const p=world.coords(i);env.refreshAgriculture({x:p.x-1,z:p.z-1,width:3,depth:3});}
 logisticsView.sync();save();
}
function commitLogistics(){
 if(!buildType||buildType==='remove'||!buildPlan?.ok||saveLocked)return;
 if(buildType==='move'){
  const r=logistics.move(buildMove,buildPoints[0],buildDir,buildFlip);if(!r.ok){drawLogisticsDraft();return;}
  refreshLogisticsCells(r.used);buildMove=null;buildPoints=[];buildPlan=null;drawLogisticsDraft();
  uiText(el('logisticsNote'),'Pronto! Toque em outra estrutura ou em Sair.');return;
 }
 const p=logistics.build(buildType,buildPoints,buildDir,buildFlip,n=>wallet().spendCash(n));
 if(!p.ok){drawLogisticsDraft();return;}
 refreshLogisticsCells(p.used);buildStart=null;buildPoints=[];buildPlan=null;drawLogisticsDraft();
 uiText(el('logisticsNote'),'Construído! Saldo: '+trialMoney(wallet().state().cash)+'. Toque no mapa para construir outra peça.');
}
const logisticStock=k=>Object.hasOwn(LOGISTICS_CROPS,k)?farm.baggedCrops()[k]??0:(isCampaign?campaign:millTrial).productStock(k);
const takeLogisticStock=(k,n)=>Object.hasOwn(LOGISTICS_CROPS,k)?farm.takeBags(k,n):(isCampaign?campaign:millTrial).takeProduct(k,n);
const receiveLogisticStock=(k,n)=>Object.hasOwn(LOGISTICS_CROPS,k)?farm.returnBags(k,n):(isCampaign?campaign:millTrial).receiveProduct(k,n);
function inspectStorage(i,removing=false){
 const m=logistics.at(i),info=logistics.storageInfo(i);
 if(!info)return;
 const owner=logistics.owner(i),origin=world.coords(owner),inCell=world.coords(logistics.near(owner,(m.dir+2)%4)),outCell=world.coords(logistics.near(logistics.outputCell(owner,m),m.dir));
 showPanel(LOGISTICS[m.type]);lines('Capacidade: '+info.total+' / '+info.capacity+' unidades.',
  '🔵 Entrada: '+inCell.x+', '+inCell.z+' · 🟠 Saída: '+outCell.x+', '+outCell.z,
  m.type==='silo'?'Recebe trigo, milho e canola. Traga os grãos ou descarregue a carretinha na moega.':'Recebe grãos, farinha, fubá e óleo embalado. O caminhão carrega farinha, fubá e óleo direto daqui.');
 const meter=document.createElement('progress');meter.max=info.capacity;meter.value=info.total;meter.setAttribute('aria-label','Ocupação do estoque');panelBody.append(meter);
 const kinds=Object.entries(LOGISTICS_ITEMS).filter(([k])=>m.type!=='silo'||Object.hasOwn(LOGISTICS_CROPS,k));
 inventoryRows(kinds.map(([k,name])=>[name,info.stock[k]??0]));
 if(!removing){
  lines('Saída '+(info.enabled?'automática ativa':'pausada')+'. O produto selecionado seguirá pela esteira laranja quando houver espaço.');
  const label=document.createElement('label');label.textContent='Produto a distribuir: ';
  const selector=document.createElement('select');selector.setAttribute('aria-label','Produto de saída');
  for(const [k,name] of [['all','Todos os produtos'],...kinds]){const o=document.createElement('option');o.value=k;o.textContent=name;selector.append(o);}
  selector.value=info.filter;selector.onchange=()=>{if(logistics.setStorageExport(i,selector.value,info.enabled))save();inspectStorage(i);};
  label.append(selector);panelBody.append(label);
  panelBody.append(button(info.enabled?'Pausar saída':'Ativar saída',()=>{if(logistics.setStorageExport(i,info.filter,!info.enabled))save();inspectStorage(i);}));
  lines('Transfira produtos entre seu inventário e o estoque:');
  for(const [k,name] of kinds){
   const available=logisticStock(k),amount=Math.min(available,info.capacity-info.total),stored=info.stock[k]??0;
   if(amount>0)panelBody.append(button('Guardar '+amount+' '+name,()=>{const n=logistics.store(i,k,amount,takeLogisticStock);if(n)save();inspectStorage(i);}));
   if(stored>0)panelBody.append(button('Retirar '+stored+' '+name,()=>{const n=logistics.withdraw(i,k,stored,receiveLogisticStock);if(n)save();inspectStorage(i);}));
  }
 }
 const remove=button('Remover '+LOGISTICS[m.type]+refundText(i),()=>removeLogistics(i));
 remove.disabled=info.total>0;panelBody.append(...(removing?[]:[button('Mover ou girar',()=>beginLogisticsMove(i))]),remove,button('Atualizar',()=>inspectStorage(i,removing)),button('Voltar',closePanel));
}
function inspectLogistics(i,removing=false){
 const m=logistics.at(i);if(!m)return;
 if(isStorage(m.type)){inspectStorage(i,removing);return;}
 showPanel(LOGISTICS[m.type]);
 const owner=logistics.owner(i),origin=world.coords(owner),processor=isProcessor(m.type);
 lines('Célula '+origin.x+', '+origin.z+' · Sentido '+['→','↓','←','↑'][m.dir]);
 if(processor){
  const inCell=world.coords(logistics.near(owner,(m.dir+2)%4)),outCell=world.coords(logistics.near(logistics.outputCell(owner,m),m.dir));
  const recipe=PROCESSING[m.type][m.recipe],input=logistics.at(logistics.near(owner,(m.dir+2)%4)),output=logistics.at(logistics.near(logistics.outputCell(owner,m),m.dir));
  lines('🔵 Entrada: '+inCell.x+', '+inCell.z+' · '+LOGISTICS_ITEMS[m.recipe], '🟠 Saída: '+outCell.x+', '+outCell.z+' · '+LOGISTICS_ITEMS[recipe.output],
   'Entrada '+(input?'com peça adjacente':'sem esteira')+' · Saída '+(output?'com peça adjacente':'sem esteira'));
  lines('Receita: 1 '+LOGISTICS_ITEMS[m.recipe]+' → 1 '+LOGISTICS_ITEMS[recipe.output]+'.',
    m.item?'Saída ocupada: '+LOGISTICS_ITEMS[m.item]:m.input?'Processando · '+(m.remaining*.4).toFixed(1)+' s restantes':'Aguardando insumos.');
  if(m.input&&m.item)lines('Entrada reservada: '+LOGISTICS_ITEMS[m.input]+' · aguarda esvaziar saída.');
 }else lines(m.item?'Material: '+LOGISTICS_ITEMS[m.item]:'Sem material no momento.');
 if(m.type==='tunnel'){const q=world.coords(m.link);lines((m.role==='in'?'Entrada':'Saída')+' · Outro terminal: '+q.x+', '+q.z);}
 if(!removing){
  if(processor){
   if(Object.keys(PROCESSING[m.type]).length>1)for(const [k,r] of Object.entries(PROCESSING[m.type])){
    const select=button('Produzir '+LOGISTICS_ITEMS[r.output],()=>{if(logistics.setRecipe(i,k))save();inspectLogistics(i);});
    select.disabled=m.recipe===k||!!m.input||!!m.item;panelBody.append(select);
   }
   lines('Conecte a esteira na entrada azul e na saída laranja. Também é possível abastecer e recolher manualmente.');
   if(m.input)panelBody.append(button('Recolher insumo '+LOGISTICS_ITEMS[m.input],()=>{if(logistics.takeInput(i,receiveLogisticStock))save();inspectLogistics(i);}));
  }else lines('Os produtos seguem automaticamente pelas esteiras conectadas. A moenda e a prensa recebem grãos e devolvem produtos pelas suas portas.');
  if(m.item){const item=m.item;panelBody.append(button('Recolher '+LOGISTICS_ITEMS[item],()=>{if(logistics.at(i)?.item===item&&logistics.take(i,receiveLogisticStock))save();inspectLogistics(i);}));}
  for(const [k,name] of Object.entries(LOGISTICS_ITEMS))if(logisticStock(k)>0&&(!processor||k===m.recipe)){
   const b=button('Colocar 1 '+name,()=>{if(logistics.feed(i,k,takeLogisticStock))save();inspectLogistics(i);});
   b.disabled=processor?!!m.input:!!m.item;panelBody.append(b);
  }
 }
 const remove=button('Remover '+(m.type==='tunnel'?'o par':'a peça')+refundText(i),()=>removeLogistics(i));remove.disabled=!!m.item||!!m.input||m.type==='tunnel'&&!!logistics.nodes.get(m.link)?.item;if(!removing)panelBody.append(button('Mover ou girar',()=>beginLogisticsMove(i)));panelBody.append(remove);
 panelBody.append(button('Atualizar',()=>inspectLogistics(i,removing)),button('Voltar',closePanel));
}
function mapTap(e){
 const p=mapPoint(e.clientX,e.clientY);if(!p)return;
 if(buildType){logisticsTap(p);return;}
 if(logistics?.at(world.idx(p.x,p.z))){inspectLogistics(world.idx(p.x,p.z));return;}
 if(!marking&&inspectHolidayAt(p.x,p.z,.9))return;
 if(!marking&&garageAlive()&&garageContains(garageSite,p.x,p.z)){showGarage();return;}
 if(isCampaign&&!marking){const found=farm.at(p.x,p.z);if(found)campaignField(found.id);return;}
 if(!marking){
  const trialPoint=trialPointAt(p.x,p.z,1.14);
  if(trialPoint){showTrial(trialPoint.kind);return;}
  if(raptorYard&&Math.hypot(p.x-raptorYard.x,p.z-raptorYard.z)<2.3){showRaptorSheet();return;}
  const found=farm.at(p.x,p.z);if(found)inspect(found.id);return;
 }
 if(!corner){corner=p;preview.visible=true;preview.position.set(p.x,.12,p.z);preview.scale.set(1,14,1);preview.material.color.setHex(0xffd153);preview.material.opacity=.75;uiText(el('fieldMarkStep'),'2/2 · Toque no canto oposto');uiText(hint,routeMark?'Agora toque no canto do outro lado.':'Agora toque no canto oposto.');return;}
 draft=plotRect(corner,p);corner=null;
 const c=farm.check(draft);
 preview.material.opacity=.35;preview.visible=true;preview.position.set(draft.x+(draft.width-1)/2,.065,draft.z+(draft.depth-1)/2);
 preview.scale.set(draft.width,1,draft.depth);preview.material.color.setHex(c.ok?0x99d57f:0xf07a54);
 el('draft').hidden=false;el('confirm').disabled=!c.ok;el('fieldMarkGuide').hidden=true;setQuickMenu(false);
 uiText(el('draftText'),draft.width+' × '+draft.depth+' · '+(c.ok?'Terreno livre':c.reason));
}
function roadBuildAllowed(x,z){
 const i=world.idx(x,z);
 // Grade's larger protected margin preserves existing infrastructure.
 // The surface alone may approach and meet an existing road without cutting it.
 if(i<0||farm.contains(i)||world.waterAt(i)||(!isSandbox&&(world.publicRoads.mask[i]||world.publicRoads.buildings[i]||world.protectedCells.has(i)||world.grid[i]||world.land[i]!=null))||worksBlocked(i,x,z)||sandboxTrees?.blocks(x,z,.55,env.treePresent)||(riverTrial?.depth(x,z)??0)>.05)return false;
 const h=earth.height(x,z);
 return [[-.5,-.5],[-.5,.5],[.5,-.5],[.5,.5]].every(([a,b])=>Math.abs(earth.height(x+a,z+b)-h)<.32);
}
function worksBlocked(i,x,z){
 if(garageAlive()&&garageModel?.blocks(x,z))return 'Remova a estrutura da garagem antes de trabalhar.';
 if(isSandbox){
  if(i<0||env?.agricultureBlocked(i,x,z)||world.agroSolids.has(i)||sandboxTrees?.blocks(x,z,.5,env?.treePresent))return 'Remova o obstáculo físico antes de trabalhar.';
  // Don't cut directly under parked machinery. No exclusion radius around
  // empty yards, resource labels, or old roads.
  if(fleetTargets(aux?.id??(tractorDrive?'tractor':null)).some(t=>t.contains(x,z)&&!(tractorDrive&&t.id==='loader'&&earth.mounted)))return 'Retire o veículo do ponto de trabalho.';
  return null;
 }
 if(farm?.contains(i))return 'A área encosta numa plantação.';
 if((isWaterMap?baseAgroBlock(i):world.agroBlockAt(i))||env.agricultureBlocked(i,x,z)||onAirstrip(airstrip,x,z)||circuitAt(raptorCircuit,x,z).track||
  raptorTrail?.rocks.some(r=>Math.hypot(x-r.x,z-r.z)<r.r+.7))return 'A área encosta em pista, rocha ou construção.';
 const stand=earth?.stand;
 if(stand&&Math.abs(x-stand.x)<=2&&z>=stand.z-3&&z<=stand.z+4)return 'Deixe livre o pátio da pá.';
 if([compactYard,largeYard,raptorYard].some(y=>y&&Math.abs(x-y.x)<4&&Math.abs(z-y.z)<4)||
    trialStops?.some(q=>Math.hypot(x-q.x,z-q.z)<3))return 'Deixe livre o pátio ou o ponto de entrega.';
 if([compactHaul?.pose,compactHaul?.trailer,haul?.pose,raptorDrive?.state,planeState?.ground?planeState:null,combinePark,lastManualCombine].some(q=>q&&Math.hypot(x-q.x,z-q.z)<2))return 'Retire os veículos de perto da área.';
 return null;
}
function riverTrialBlocked(i,x,z,placed=true){
 if(isSandbox)return i<0||!!(env?.agricultureBlocked(i,x,z)||world.agroSolids.has(i));
 return i<0||!!(world.publicRoads.mask[i]||world.publicRoads.buildings[i]||world.protectedCells.has(i)||
  world.grid[i]||world.land[i]!=null||baseAgroBlock(i)||env.agricultureBlocked(i,x,z)||
  circuitAt(raptorCircuit,x,z).track||onAirstrip(airstrip,x,z)||raptorTrail?.rocks.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.7)||
  placed&&((!isWaterMap&&farm?.contains(i))||[compactYard,largeYard,raptorYard,earth?.stand].some(p=>p&&Math.hypot(x-p.x,z-p.z)<3.3)));
}
function installRiverTrial(saved){
 if(isWaterMap){
  riverTrial=isSandbox?createSandboxHydrology(world,earth.height,(i,x,z)=>!earth.hasGround(x,z)||riverTrialBlocked(i,x,z)):createRiverTrial(world,null,earth.height,riverTrialBlocked,{mapWide:true});
  if(isSandbox){riverTrial.tick(0,true);world.waterAt=i=>riverTrial.active().has(i)?(world.water[i]||1):0;}
  riverTrialVisual=createRiverMapVisual(scene,world,earth.height);
  irrigation=createMapIrrigation(world,riverTrial,earth.height,saved);
  return;
 }
 const site=chooseRiverTrial(world,map.spawn,(i,x,z)=>riverTrialBlocked(i,x,z,false),
  p=>excavatorFits(p,(x,z)=>{
   const a=Math.round(x),b=Math.round(z),i=world.idx(a,b);
   return !world.waterAt(i)&&!riverTrialBlocked(i,a,b,false);
  }));
 if(!site)return;
 riverTrial=createRiverTrial(world,site,earth.height,riverTrialBlocked);
 riverTrialVisual=createRiverTrialVisual(scene,world,earth.height);
}
function prepRiverTest(enterBat=false){
 const q=riverTrial?.site;if(!q)return;
 if(enterBat){
  const v=campAux.excavator;
  if(!v||!excavatorClear(q.pose)||earth.excavator.length){
   showEarthMenu();lines('A vaga da margem precisa estar livre e a concha vazia. Você também pode dirigir até lá.');return;
  }
  v.pose={...q.pose};v.arm=excavatorArm(PARK);v.controller=null;drawAux(v,0,0);startAux('excavator');return;
 }
 closePanel();setMark(false);viewAt(q.x,q.z,13);announce('Teste do rio · escave a margem seca até a água entrar no canal.');
}
function refreshRiver(dt,force=false){
 if(!riverTrial)return;
 if(riverTrial.tick(dt,force))riverTrialVisual.update(riverTrial.active(),riverTrial.seams());
 riverTrialVisual.tick(last*.001);
}
function clearAlteredMud(){
 if(!isSandbox||!sandboxSurfaces)return;
 for(let i=mudPatches.length-1;i>=0;i--){
  const p=mudPatches[i];let altered=false;
  for(let z=Math.floor(p.z-3);z<=Math.ceil(p.z+3)&&!altered;z++)for(let x=Math.floor(p.x-3);x<=Math.ceil(p.x+3);x++)
   if(sandboxSurfaces.removedAt(world.idx(x,z))&&roadMudAt([p],x,z)){altered=true;break;}
  if(altered){const m=sandboxMudVisuals.get(p.id);m?.removeFromParent();m?.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});sandboxMudVisuals.delete(p.id);mudPatches.splice(i,1);}
 }
}
function refreshEarth(dt=0,force=false){
 roadPaintTimer-=dt;
 if(sandboxRoads&&(force||roadPaintTimer<=0)){
  const roadsChanged=sandboxSurfaces.dirtyRects();if(roadsChanged.length)clearAlteredMud();
  for(const r of [...sandboxRoads.dirtyRects(),...roadsChanged]){env.paintSandboxRoads(r);env.refreshAgriculture(r);}
  roadPaintTimer=.14;
 }
 meshTimer-=dt;sceneryTimer-=dt;
 if(meshTimer<=0||force){
  const rects=earth.dirtyRegions();
  if(rects.length){
   for(const r of rects){
    env.updateEarthworks(r,earth.height);demolition?.terrainChanged(r);if(garageAlive())garageModel?.updateGround(r);
    if((isWaterMap&&riverTrial)||overlapsRiverTrial(riverTrial?.site,r)){if(!isSandbox)env.updateRiverBanks(r,earth.height);riverTrial.mark(r);riverTrialVisual.mark?.(r);}
    if(!sceneryPatch)sceneryPatch=new Map();const k=Math.floor(r.x/32)+':'+Math.floor(r.z/32),q=sceneryPatch.get(k);if(q){const x=Math.min(q.x,r.x),z=Math.min(q.z,r.z);sceneryPatch.set(k,{x,z,width:Math.max(q.x+q.width,r.x+r.width)-x,depth:Math.max(q.z+q.depth,r.z+r.depth)-z});}else sceneryPatch.set(k,r);
   }
   if(isSandbox&&planeState?.ground){planeState.y=planeFloor(planeState.x,planeState.z);planeMesh.render(planeState,0,false,planeState.y);}
   meshTimer=isSandbox ? .016 : .067;
  }
 }
 if(isSandbox&&airstrip&&!runwayRemoved&&farm&&(force||compactDirty)&&runwayHasCrops()){runwayRemoved=true;planeMesh.runway.visible=false;}
 if(sceneryPatch&&(force||sceneryTimer<=0)){
  for(const r of sceneryPatch.values())env.refreshAgriculture({x:r.x-1,z:r.z-1,width:r.width+2,depth:r.depth+2});
  sceneryPatch=null;sceneryTimer=.5;
 }
 refreshRiver(dt,force);
}
function showEarthMenu(){
 showPanel('Terraplanagem livre');
 lines('Não precisa demarcar. Engate a pá no trator grande e trabalhe onde houver solo livre no mapa.',
 'Analógico da pá: ↑ sobe a lança, ↓ baixa, ← recolhe a concha e → despeja. Na terra, encoste o gume no chão e avance devagar. Recolha a concha para interromper a descarga.',
 isSandbox?'Escave margens e leitos, aterre trechos e abra novos canais. A água segue as conexões com as nascentes. Estradas antigas e solo das jazidas também podem ser alterados; escavar ou aterrar uma lavoura destrói o cultivo naquele ponto. Remova árvores e estruturas físicas antes de trabalhar.':isWaterMap?'Margens podem ser escavadas em todo o mapa. Leitos originais, estradas, jazidas, plantações e construções ficam protegidos.':
 'Estradas, rios, jazidas, plantações e construções ficam protegidos. A terra que cai sobre um piso protegido fica solta e pode ser recolhida.');
 if(isWaterMap){
  if(isSandbox)lines('Demolição: conduza o trator de esteiras contra estruturas e ruínas. Continue pressionando; o entulho permanece e pode ser empurrado.');
  if(isSandbox)lines('Floresta física: avance com o trator grande contra árvores finas, ou empurre com a concha da SET7. Com a pá ou concha abaixada, empurre os troncos para fora do terreno. Eles ficam onde você deixar, inclusive ao reabrir.');
  lines('Abra um canal abaixo da água e ligado ao rio para encher. Para regar, leve o canal até duas células do campo, sem um barranco alto no meio.',
   'Um solo úmido por parte da safra rende até 25% a mais. Ficar alagado por parte da safra pode cortar até metade da colheita. Aterre a entrada do canal para interromper a água. Esta partida tem save próprio.');
 }else if(riverTrial){
  lines('Teste do rio: escave a margem seca até abrir uma passagem abaixo da linha d’água. O canal só enche se estiver ligado ao rio. Aterre a entrada para interromper o fluxo.');
  panelBody.append(button('Mostrar trecho do rio',()=>prepRiverTest()),button('Testar na margem com a SET7',()=>prepRiverTest(true)));
 }
 if(earth.stand)panelBody.append(button('Mostrar o pátio da pá',()=>{
  const q=earth.stand;closePanel();setMark(false);viewAt(q.x,q.z,9);announce('Pátio da pá · siga a seta de frente e pare na vaga amarela.');
 }));else lines('Sem vaga livre para a pá nesta partida.');
 panelBody.append(button('Entrar no trator grande',startTractor));
 if(campAux.excavator){lines('Escavadeira: pare e toque em Operar braço. Posicione a concha, recolha terra e gire a cabine para outro ponto. Vire a concha para despejar.');panelBody.append(button('Entrar na escavadeira',()=>startAux('excavator')));}
 if(campAux.grader){lines('Motoniveladora: baixe a lâmina e avance devagar. Lâmina reta preenche pontos baixos; inclinada, também empurra o excedente para o lado.',...(isSandbox?['Para fazer uma estrada, libere o caminho de árvores e troncos, deixe a lâmina reta e abaixada, depois dirija pelo trajeto desejado. Repita para compactar. O caminho segue o relevo e pode voltar a ser lavoura.']:[]));panelBody.append(button('Entrar na motoniveladora',()=>startAux('grader')));}
}
function noteFreeWork(r){
 for(const q of r?.created??[]){
  sandboxRoads?.clearRect({...q,width:1,depth:1});sandboxSurfaces?.clearRect({...q,width:1,depth:1});
  const p=sandboxFieldPatch;
  if(!p)sandboxFieldPatch={x:q.x,z:q.z,width:1,depth:1};
  else{
   const x=Math.min(p.x,q.x),z=Math.min(p.z,q.z),right=Math.max(p.x+p.width,q.x+1),bottom=Math.max(p.z+p.depth,q.z+1);
   sandboxFieldPatch={x,z,width:right-x,depth:bottom-z};
  }
 }
 if(r?.changed){compactDirty=true;if(!starterId)starterId=farm.list()[0]?.id??0;}
}
function refresh(p=null){
 if(sandboxFieldPatch){env.refreshAgriculture(sandboxFieldPatch);sandboxFieldPatch=null;}
 if(p&&farm.get(p.id)&&sandboxRoads){
  if(p.free){for(let j=0;j<p.cover.length;j++)if(p.cover[j]!=='.'){const cell={x:p.x+j%p.width,z:p.z+Math.floor(j/p.width),width:1,depth:1};sandboxRoads.clearRect(cell);sandboxSurfaces?.clearRect(cell);}}
  else {sandboxRoads.clearRect(p);sandboxSurfaces?.clearRect(p);}
 }
 visual.sync(farm.list(),world.getClock());if(p)env.refreshAgriculture(p);
}
function showPanel(title){
 if(noticeUntil!==Infinity)hideNotice();
 if(aux?.id==='excavator'||aux?.id==='backhoe'){resetExcInputs();loaderTouch.reset();drivingTouch.reset();aux.controller?.stop?.();keys.clear();loaderKeys.clear();}
 setQuickMenu(false);
 if(walk){walkingTouch.reset();keys.clear();lookDrag=null;el('boardVehicle').hidden=true;}
 delete panel.dataset.campMill;delete panel.dataset.raptorSheet;delete panel.dataset.vehicles;delete panel.dataset.flourOrder;delete panel.dataset.shopOrders;delete panel.dataset.field;delete panel.dataset.phase;delete panel.dataset.helpers;delete panel.dataset.itinerary;delete panel.dataset.routeScreen;delete panel.dataset.trial;panelBody.classList.remove('route-page');
 uiText(el('panelTitle'),title);panelBody.replaceChildren();if(!panel.open)panel.showModal();
}
function lines(...strings){
 for(const text of strings){const p=document.createElement('p');p.textContent=text;panelBody.append(p);}
}
function closePanel(){inspectId=null;campCrank=0;campBatch=null;panel.close();}
function soilDot(color){
 const dot=document.createElement('span');dot.className='field-dot';dot.setAttribute('aria-hidden','true');dot.style.setProperty('--field-color',color);return dot;
}
function fieldLegend(id){
 showPanel('Estados do campo');
 const list=document.createElement('ol');list.className='field-guide';
 for(const info of [SOIL_PHASES.raw,SOIL_PHASES.prepared,...WHEAT_PHASES]){
  const row=document.createElement('li'),title=document.createElement('strong'),detail=document.createElement('small');
  title.textContent=info.label;detail.textContent=info.detail;row.append(soilDot(info.color),title,detail);list.append(row);
 }
 panelBody.append(list,button('Voltar ao campo',()=>inspect(id)));
}
function irrigationStatus(p){
 const s=irrigation.summary(p);
 return 'Água no campo: '+s.wet+' de '+p.area+' células úmidas'+(s.flood?' · '+s.flood+' alagadas':'')+'.';
}
function beginFieldMark(){
 if(mode==='walk')leave();
 if(mode!=='map')return;
 closePanel();routeMark=null;setMark(true);
}
function selectCareerField(id){
 const p=farm.get(id),old=farm.get(starterId);
 if(!p||old?.id!==id&&old?.tank)return false;
 if(starterId===id)return true;
 starterId=id;handActive=false;handCell=-1;
 if(parkedManual&&lastManualCombine){
  const oldDock=parkedManual.dock;
  const dock=chooseCampaignDock(p);lastManualCombine={...lastManualCombine,id};
  parkedManual.dock=dock;parkedManual.visual.setDock(dock);
  if(oldDock?.external)env.refreshAgriculture(oldDock);if(dock.external)env.refreshAgriculture(dock);
 }
 save();return true;
}
function showSandboxFields(){
 showPanel('Meus campos');
 if(!farm.list().length)lines('Nenhum campo ainda. Use enxada ou arado em terreno livre, ou demarque uma área.');
 for(const p of farm.list())panelBody.append(button('Campo '+p.id+' · '+cropName(p)+' · '+FIELD_LOOKUP[farm.stage(p)].label,()=>inspect(p.id)));
 panelBody.append(button('Demarcar campo',beginFieldMark));
}
function campaignFields(){
 showPanel('Meus campos');
 if(!farm.list().length)lines('Nenhum campo demarcado. Escolha dois cantos de um terreno livre para começar.');
 for(const p of farm.list())panelBody.append(button((p.id===starterId?'Cultivando · ':'')+'Campo '+p.id+' · '+p.width+' × '+p.depth,()=>campaignField(p.id)));
 panelBody.append(button('Demarcar campo',beginFieldMark),button('Voltar ao objetivo',()=>campaignGuide()));
}
function campaignField(id,note=''){
 const p=farm.get(id);if(!p){campaignFields();return;}
 showPanel('Campo '+p.id+' · '+p.width+' × '+p.depth);
 const c=farm.coverage(p);lines(note||((p.id===starterId?'Campo selecionado. ':'')+cropName(p)+' · '+FIELD_LOOKUP[farm.stage(p)].label),'Arado: '+c.tilled+'/'+p.area+' · Semeado: '+c.seeded+'/'+p.area,'Na doca: '+(stockText(p.stockCrops)||'vazia')+' · Tanque: '+p.tank);
 const row=document.createElement('div');row.className='rows';
 row.append(button('Cultivar este campo',()=>{if(selectCareerField(id)){campaignGuide();}else campaignField(id,'Descarregue o tanque da colheitadeira do campo atual antes de trocar.');}));
 if(p.id===starterId&&campaign.state().tractor)row.append(button('Escolher cultura',()=>campaignCropMenu()));
 row.append(button('Ver campo no mapa',()=>{if(walk)leave();closePanel();viewAt(p.x+(p.width-1)/2,p.z+(p.depth-1)/2,11);}));
 row.append(button('Desmarcar campo',()=>confirmRemoveField(id)),button('Meus campos',campaignFields),button('Demarcar novo campo',beginFieldMark));panelBody.append(row);
}
function confirmRemoveField(id){
 const p=farm.get(id);if(!p)return;
 showPanel('Desmarcar este campo?');
 if(p.stock||p.tank){
  lines('Há grãos na doca ou no tanque. Recolha e descarregue antes de desmarcar para não perder a colheita.');
  panelBody.append(button('Voltar',()=>inspect(id)));return;
 }
 lines(p.cover.includes('2')?'A cultura ainda plantada será perdida. Os grãos já guardados e o dinheiro não mudam.':'A demarcação e os sulcos serão retirados. O solo e os grãos já guardados ficam preservados.');
 panelBody.append(button('Desmarcar',()=>{
  const current=farm.get(id);if(!current||current.stock||current.tank){confirmRemoveField(id);return;}
  if(drive?.id===id){lines('Saia da máquina antes de desmarcar.');return;}
  if(helpers.activeId===id||helpers.itineraryRunning&&helpers.itinerary()?.stops?.some(s=>s.id===id))pauseHelpers();
  const removed=farm.remove(id);if(!removed)return;
  if(!isCampaign)releaseMillForField(id);
  helpers.remove(id);handActive=false;handCell=-1;
  if(starterId===id){
   if(isCampaign){
    starterId=0;const next=farm.list()[0];
    if(next)selectCareerField(next.id);
    else if(parkedManual&&lastManualCombine){const oldDock=parkedManual.dock;lastManualCombine={...lastManualCombine,id:0};parkedManual.dock=null;parkedManual.visual.setDock(null);if(oldDock?.external)env.refreshAgriculture(oldDock);}
   }else starterId=farm.list()[0]?.id??0;
  }
  if(!isCampaign&&lastManualCombine?.id===id&&parkedManual){const oldDock=parkedManual.dock;lastManualCombine={...lastManualCombine,id:0};parkedManual.dock=null;parkedManual.visual.setDock(null);if(oldDock?.external)env.refreshAgriculture(oldDock);}
  if(combinePark?.id===id)combinePark=null;
  closePanel();refresh(removed);save();
  if(isCampaign)campaignFields();else announce('Campo desmarcado. Você pode cultivar outro local.');
 }),button('Cancelar',()=>inspect(id)));
}
function inspect(id){
 if(isCampaign){campaignField(id);return;}
 const p=farm.get(id);if(!p)return;
 inspectId=id;
 const phase=farm.stage(p),c=farm.coverage(p),seconds=farm.secondsLeft(p),info=FIELD_LOOKUP[phase];
 showPanel(p.free?'Campo livre '+p.id+' · '+p.area+' células':'Campo '+p.id+' · '+p.width+' × '+p.depth);
 panel.dataset.field=String(id);panel.dataset.phase=phase;
 const badge=document.createElement('div'),label=document.createElement('strong'),time=document.createElement('span');
 badge.className='field-state';label.textContent=info.label;time.className='field-time';time.textContent=seconds?seconds+' s até colher':'';
 badge.append(soilDot(info.color),label,time);panelBody.append(badge);
 if(phase==='raw'&&c.tilled)lines('Arado: '+c.tilled+'/'+p.area+' células');
 if(phase==='planting')lines('Semeado: '+c.seeded+'/'+p.area+' células');
 if(irrigation){const wet=document.createElement('p');wet.className='field-irrigation';wet.textContent=irrigationStatus(p);panelBody.append(wet);}
 if(p.fertilized)lines('Adubo aplicado: '+p.fertilized+' de '+p.area+' células.'+(p.fertilized>=Math.ceil(p.area*.5)?' A plantação cresce mais rápido.':''));
 lines(cropName(p)+' · Tanque: '+p.tank+'/'+harvestTankCapacity(p),'Na doca: '+(stockText(p.stockCrops)||'vazia'),'Ensacado: '+(stockText(farm.baggedCrops())||'nenhum'));
 const rows=document.createElement('div');rows.className='rows';panelBody.append(rows);
 rows.append(button('Entrar no trator pequeno',()=>startCompact(p.id)));
 if(phase==='raw'&&!p.tank)rows.append(button('Trator · Arar',()=>startTractor('plow')));
 if(phase==='prepared'||phase==='planting')rows.append(button('Trator · Semear',()=>startTractor('seed')));
 rows.append(button(phase==='ripe'||p.tank?'Colheitadeira':'Colheitadeira · Treinar direção',()=>startDrive(id,'harvest')));
 if(isSandbox&&p.free){
  const choose=button('Escolher cultura · '+cropName(p),()=>{
   showPanel('O que plantar?');lines('Escolha a cultura antes de semear.');
   const list=document.createElement('div');list.className='rows';
   for(const [key,name] of Object.entries(CROPS)){
    const b=button(name,()=>{if(farm.setCrop(id,key)){refresh();save();inspect(id);}});
    b.disabled=p.plantedAt!==null||p.cover.includes('2')||p.tank>0||p.crop===key;list.append(b);
   }
   list.append(button('Voltar ao campo',()=>inspect(id)));panelBody.append(list);
  });rows.prepend(choose);
  lines('Campo livre: trabalhe a pé ou com as máquinas. Ajudantes ainda exigem campo retangular.');
 }else{
  const crew=button('Ajudantes · Cultivar automaticamente',()=>configureHelpers(id));
  crew.className='helper-primary helper-entry';rows.before(crew);
  if(helpers.get(id)){const state=document.createElement('p');state.className='helper-state';crew.after(state);syncHelperStatus(id);}
 }
 rows.append(button('Legenda dos estágios',()=>fieldLegend(id)));
 const trial=millTrial?.state();
 if(trial?.kit)rows.prepend(button('Instalar moenda neste campo',()=>installMill(id)));
 if(trial?.mill?.id===id)rows.prepend(button('Usar a moenda',()=>showTrial('mill')));
 if(p.stock)rows.append(button('Ensacar grãos',()=>{farm.collect(id);refresh();save();inspect(id);}));
 rows.append(button('Desmarcar campo',()=>confirmRemoveField(id)));
}
const helperSteps=[
 ['Arar','O trator prepara a terra.'],['Semear','O trator planta o trigo.'],['Esperar','O trigo cresce sozinho.'],
 ['Colher','A colheitadeira recolhe o trigo maduro.'],['Descarregar','A colheitadeira leva o trigo para a doca.']
];
const helperStepFor={plow:0,seed:1,parkTractor:2,grow:2,harvest:3,deliver:4,unloading:4,parkCombine:4,full:4};
function syncHelperStatus(id){
 const plan=helpers.get(id),p=farm.get(id);
 if(!p)return;
 const kind=plan?.enabled?helpers.status(id):'paused';
 const status=panelBody.querySelector('.helper-state');
 if(status&&plan){
  const text=HELPER_LABELS[kind];
  uiText(status,text+' · Safras concluídas: '+plan.cycles);
 }
 const progress=panelBody.querySelector('.helper-progress');
 if(!progress)return;
 const index=plan?.enabled?helperStepFor[kind]:undefined;
 for(const [i,row] of [...panelBody.querySelectorAll('.helper-steps li')].entries()){
  if(i===index)row.setAttribute('aria-current','step');else row.removeAttribute('aria-current');
 }
 const total=p.area;
 let current=plan?.enabled?'As máquinas seguem para o próximo passo.':'';
 if(kind==='plow'&&plan?.enabled)current=total-farm.coverage(p).raw+' de '+total+' células aradas.';
 if(kind==='seed'&&plan?.enabled)current=farm.coverage(p).seeded+' de '+total+' células semeadas.';
 if(kind==='grow')current='Faltam '+farm.secondsLeft(p)+' s de jogo. A colheita começa sozinha.';
 if(kind==='harvest')current=farm.coverage(p).seeded+' células ainda por colher.';
 if(kind==='deliver'||kind==='unloading')current='Tanque: '+p.tank+' de '+harvestTankCapacity(p)+' unidades.';
 if(kind==='blocked')current='Pause os ajudantes para reposicionar a máquina e depois retome.';
 if(kind==='full')current='Ensaque o trigo para liberar espaço de contagem.';
 uiText(progress,current);progress.hidden=!current;
 const stock=panelBody.querySelector('.helper-stock');
 if(stock)uiText(stock,'Na doca: '+(stockText(p.stockCrops)||'vazia')+' · Sem limite neste teste');
 const bag=panelBody.querySelector('.helper-bag');
 if(bag){bag.disabled=p.stock===0;bag.hidden=p.stock===0;}
}
function configureHelpers(id){
 const p=farm.get(id);if(!p)return;
 if(p.free){showPanel('Ajudantes');lines('Campos livres são manuais nesta etapa. Os ajudantes continuam disponíveis nos campos retangulares.');panelBody.append(button('Voltar ao campo',()=>inspect(id)));return;}
 const routeActive=helpers.itinerary()?.enabled;
 const plan=helpers.get(id),busy=helpers.activeId!==null&&helpers.activeId!==id;
 showPanel('Ajudantes · Campo '+id);panel.dataset.helpers=String(id);
 // This dialog stays open as stages change. Updating text in place preserves
 // keyboard focus and lets a beginner watch state without reopening the panel.
 const intro=document.createElement('p');intro.className='helper-intro';
 intro.textContent=plan?.enabled?'A safra recomeça sozinha depois da última descarga.':'O trator e a colheitadeira cuidam da safra. Você pode acompanhar ou pausar quando quiser.';
 panelBody.append(intro);
 const status=document.createElement('p');
 status.className='helper-state';status.setAttribute('role','status');
 status.hidden=!plan;panelBody.append(status);
 const progress=document.createElement('p');progress.className='helper-progress';panelBody.append(progress);
 const action=document.createElement('div');action.className='helper-actions';panelBody.append(action);
 const equip=document.createElement('details');equip.className='helper-options';
 const summary=document.createElement('summary');
 summary.textContent='Cultivo e máquinas · '+CROPS[plan?.crop??'wheat'];
 equip.append(summary);
 const form=document.createElement('div');form.className='helper-form';equip.append(form);
 function select(key,label,options,value){
  const line=document.createElement('div'),name=document.createElement('label'),control=document.createElement('select');
  control.id='helper-choice-'+key;name.htmlFor=control.id;name.textContent=label;
  line.append(name,control);form.append(line);
  for(const [key,name] of options){const item=document.createElement('option');item.value=key;item.textContent=name;control.append(item);}
  control.value=value;control.disabled=!!plan?.enabled;return control;
 }
 const crop=select('crop','Cultivo',Object.entries(CROPS),plan?.crop??'wheat');
 const tr=select('tractor','Arar e semear',[['tractor',MACHINES.tractor]],plan?.tractor??'tractor');
 const co=select('combine','Colher e descarregar',[['combine',MACHINES.combine]],plan?.combine??'combine');
 const watch=button('Acompanhar no mapa',()=>{
  if(mode!=='map')leave();
  setMark(false);closePanel();
  const span=Math.max(11,Math.max(p.width,p.depth)/Math.min(1,camera.aspect))*1.25;
  viewAt(p.x+(p.width-1)/2,p.z+(p.depth-1)/2,span);
 });
 watch.className='helper-primary';
 if(plan?.enabled){
  action.append(watch,button('Pausar ajudantes',()=>{helpers.enable(id,false);clearHelperCombine();save();configureHelpers(id);}));
 }else if(routeActive){
  const occupied=document.createElement('p');occupied.textContent='As máquinas estão seguindo o roteiro de campos.';
  action.append(occupied,button('Ver o trabalho',()=>configureItinerary(id)));
 }else if(busy){
  const occupied=document.createElement('p');occupied.textContent='As máquinas estão no campo '+helpers.activeId+'. Pause aquele campo para usá-las aqui.';
  action.append(occupied,button('Ver campo em trabalho',()=>configureHelpers(helpers.activeId)));
 }else{
  const launch=button(plan?'Retomar safra':'Começar safra automática',()=>{
   if(helpers.itinerary()?.enabled||helpers.activeId!==null&&helpers.activeId!==id)return;
   if(!helpers.configure(id,{crop:crop.value,tractor:tr.value,combine:co.value}))return;
   if(garage?.stored('tractor')||garage?.stored('combine')){lines('Retire o trator grande e a colheitadeira da garagem antes de chamar ajudantes.');return;}
   if(helpers.enable(id,true)){save();configureHelpers(id);}
  });
  launch.className='helper-primary';action.append(launch);
 }
 const steps=document.createElement('ol');steps.className='helper-steps';steps.setAttribute('aria-label','Etapas da safra');
 for(const [label,help] of helperSteps){
  const li=document.createElement('li'),name=document.createElement('strong'),desc=document.createElement('small');
  name.textContent=label;desc.textContent=help.replace('o trigo','a cultura').replace('O trigo','A cultura');li.append(name,desc);steps.append(li);
 }
 const stock=document.createElement('small');stock.className='helper-stock';
 const bag=button('Ensacar grãos da doca',()=>{const result=farm.collect(id);if(result.ok){refresh();save();syncHelperStatus(id);}});
 bag.className='helper-bag';
 action.append(button('Trabalhar em vários campos',()=>configureItinerary(id)));
 panelBody.append(steps,stock,bag,equip,button('Voltar ao campo',()=>inspect(id)));
 syncHelperStatus(id);
}

const simpleWork={plow:'Preparando a terra',seed:'Plantando',grow:'Esperando a planta crescer',
 harvest:'Colhendo',deliver:'Levando os grãos para a doca',unloading:'Deixando os grãos na doca',
 transit:'Indo para o próximo campo',waiting:'Esperando a vez',parkTractor:'Saindo da frente',parkCombine:'Saindo da frente',
 paused:'Pausou',done:'Terminou',blocked:'Não conseguiu passar',full:'Precisa esvaziar a doca'};
const seedIcons={wheat:'🌾',canola:'🌼',corn:'🌽'};
const flatButton=(title,fn,main=false)=>{
 const b=button(title,fn);b.className=main?'helper-primary route-btn':'route-btn';return b;
};
function routeSection(title){
 showPanel(title);
 panel.dataset.routeScreen='yes';
 panelBody.classList.add('route-page');
 panel.scrollTop=0;
}
function routeNote(text){
 const p=document.createElement('p');p.className='route-note';p.textContent=text;panelBody.append(p);
}
function routeButtons(...items){
 const div=document.createElement('div');div.className='route-actions';div.append(...items);panelBody.append(div);return div;
}
function routeMore(label){
 const d=document.createElement('details'),s=document.createElement('summary');s.textContent=label;d.append(s);panelBody.append(d);return d;
}
function rememberRoute(origin){
 const plan=helpers.itinerary();
 if(!routeDraft)routeDraft={origin,stops:plan?.stops.map(s=>({...s}))??[],repeat:plan?.repeat??false};
 routeDraft.stops=routeDraft.stops.filter(s=>farm.get(s.id));
 return routeDraft;
}
function viewWorkField(id){
 const p=farm.get(id);if(!p)return;
 if(mode!=='map')leave();
 closePanel();viewAt(p.x+(p.width-1)/2,p.z+(p.depth-1)/2,Math.max(13,Math.max(p.width,p.depth)*1.4));
}
function configureItinerary(origin){
 if(helpers.itineraryRunning){routeLive(origin);return;}
 const d=rememberRoute(origin);
 if(d.stops.length)routeReview(d);
 else routeChooseField(d,0);
}
function routeLive(origin){
 routeSection('As máquinas estão trabalhando');
 panel.dataset.itinerary=String(origin);
 const live=document.createElement('div');live.className='route-workers';
 for(const [kind,label,icon] of [['tractor','Trator','🚜'],['combine','Colheitadeira','🌾']]){
  const row=document.createElement('div'),title=document.createElement('strong'),detail=document.createElement('p');
  title.textContent=icon+' '+label;detail.dataset.worker=kind;row.append(title,detail);live.append(row);
 }
 panelBody.append(live);
 routeButtons(flatButton('Ver no mapa',()=>{
  const t=helpers.itineraryStatus('tractor'),c=helpers.itineraryStatus('combine');
  viewWorkField(t?.id??c?.id??origin);
 },true),flatButton('Pausar',()=>{helpers.enableSequence(false);save();routeDraft=null;routeReview(rememberRoute(origin),'Trabalho pausado. Você pode continuar de onde parou.');}));
 syncItinerary();
}
function routeChooseField(d,index){
 const editing=index<d.stops.length;
 const open=farm.list().filter(p=>!p.free&&!d.stops.some((s,i)=>i!==index&&s.id===p.id));
 routeSection(index===0&&!editing?'Qual campo vai primeiro?':'Qual campo vem depois?');
 routeNote('Toque no campo onde as máquinas vão trabalhar.');
 const choices=document.createElement('div');choices.className='route-choices';
 for(const p of open){
  const pick=flatButton('Campo '+p.id,()=>routeChooseCrop(d,index,p.id));
  const size=document.createElement('small');size.textContent=p.width+' × '+p.depth;size.setAttribute('aria-hidden','true');pick.append(size);
  choices.append(pick);
 }
 panelBody.append(choices);
 if(!open.length){
  routeNote('Você já colocou todos os campos na fila. Crie outro para continuar.');
  routeButtons(flatButton('Criar outro campo',()=>routeCreateField(d,index),true));
 }
 routeButtons(flatButton('Voltar',()=>d.stops.length?routeReview(d):configureHelpers(d.origin)));
}
function routeCreateField(d,index){
 if(mode!=='map')leave();
 closePanel();setMark(true);routeMark={d,index};
 uiText(hint,'Toque em um canto do novo campo e depois no canto do outro lado.');
}
function routeChooseCrop(d,index,id){
 const p=farm.get(id);if(!p){routeChooseField(d,index);return;}
 const prior=d.stops[index],same=prior?.id===id,existing=p.plantedAt!==null||p.tank>0||p.cover.includes('2');
 routeSection('O que plantar no campo '+id+'?');
 routeNote(existing?'Já tem '+cropName(p).toLowerCase()+' aqui. Colha essa planta antes de trocar.':'Toque na semente que você quer plantar.');
 const choices=document.createElement('div');choices.className='route-choices';
 const pick=(crop,mode=null)=>{
  d.stops[index]={id,crop,sow:mode!=='plow',hold:mode==='hold'?true:mode==='plow'?false:same&&prior.hold};
  routeReview(d);
 };
 for(const [crop,name] of Object.entries(CROPS)){
  const b=flatButton(name,()=>pick(crop));
  const icon=document.createElement('span');icon.textContent=seedIcons[crop];icon.setAttribute('aria-hidden','true');b.prepend(icon);
  b.disabled=existing&&p.crop!==crop;
  if(same&&prior?.sow&&prior.crop===crop)b.classList.add('route-selected');
  choices.append(b);
 }
 panelBody.append(choices);
 const extra=routeMore('Outras tarefas');
 const extras=document.createElement('div');extras.className='route-actions';
 extras.append(flatButton('Só preparar a terra',()=>pick(p.crop,'plow')));
 if(same&&prior.sow)extras.append(flatButton(prior.hold?'Ir ao próximo depois de plantar':'Esperar a colheita antes de ir',()=>{
  d.stops[index]={...prior,hold:!prior.hold};routeReview(d);
 }));
 extra.append(extras);
 if(same){
  const edit=routeMore('Mudar a ordem ou tirar da fila'),actions=document.createElement('div');actions.className='route-actions';
  const move=(offset)=>{[d.stops[index],d.stops[index+offset]]=[d.stops[index+offset],d.stops[index]];routeReview(d);};
  if(index>0)actions.append(flatButton('Colocar antes',()=>move(-1)));
  if(index<d.stops.length-1)actions.append(flatButton('Colocar depois',()=>move(1)));
  actions.append(flatButton('Tirar este campo da fila',()=>{
   d.stops.splice(index,1);if(d.stops.length)routeReview(d);else routeChooseField(d,0);
  }));
  edit.append(actions);
 }
 routeButtons(flatButton('Voltar',()=>d.stops.length?routeReview(d):routeChooseField(d,index)));
}
function routeReview(d,message=''){
 if(!d.stops.length){routeChooseField(d,0);return;}
 const old=helpers.itinerary(),enough=d.stops.length>=2;
 const available=farm.list().some(p=>!p.free&&!d.stops.some(s=>s.id===p.id));
 const same=old&&old.repeat===d.repeat&&JSON.stringify(old.stops)===JSON.stringify(d.stops);
 const resuming=same&&(old.repeat||old.tractor<old.stops.length||old.combine<old.stops.length);
 routeSection('Por onde as máquinas vão?');
 if(message){const notice=document.createElement('p');notice.className='route-notice';notice.setAttribute('role','status');notice.textContent=message;panelBody.append(notice);}
 else routeNote(enough?'Elas vão trabalhar nestes campos, nessa ordem.':'Escolha mais um campo para montar a fila.');
 const list=document.createElement('ol');list.className='route-order';panelBody.append(list);
 for(const [i,stop] of d.stops.entries()){
  const li=document.createElement('li'),label=document.createElement('div'),title=document.createElement('strong'),details=document.createElement('small');
  title.textContent='Campo '+stop.id;
  details.textContent=stop.sow?CROPS[stop.crop]+(stop.hold?' · Esperar a colheita':''):'Só preparar a terra';
  label.append(title,details);
  const edit=flatButton('Mudar',()=>routeChooseCrop(d,i,stop.id));edit.setAttribute('aria-label','Mudar o que fazer no campo '+stop.id);
  li.append(label,edit);list.append(li);
 }
 const add=flatButton(available?'Escolher outro campo':'Criar outro campo',()=>{
  if(available)routeChooseField(d,d.stops.length);else routeCreateField(d,d.stops.length);
 },!enough);
 const primary=flatButton(resuming?'Continuar trabalho':'Começar trabalho',()=>{
  const plan=helpers.itinerary();
  const unchanged=plan&&plan.repeat===d.repeat&&JSON.stringify(plan.stops)===JSON.stringify(d.stops);
  if(!unchanged&&!helpers.setSequence(d.stops,d.repeat)){routeReview(d,'Algum campo já tem outra planta crescendo. Toque em Mudar e escolha a planta que já está lá.');return;}
  if(garage?.stored('tractor')||garage?.stored('combine')){lines('Retire as máquinas da garagem antes de iniciar o roteiro.');return;}
  if(helpers.enableSequence(true)){routeDraft=null;save();routeLive(d.origin);}
 },true);
 if(enough)routeButtons(primary);
 if(d.stops.length<12)routeButtons(add);
 if(helpers.activeId!==null&&enough)routeNote('Começar a fila pausa o trabalho que já está rodando em outro campo.');
 if(enough){
  const opts=routeMore('Mais opções'),label=document.createElement('label'),repeat=document.createElement('input');
  repeat.type='checkbox';repeat.checked=d.repeat;repeat.onchange=()=>{d.repeat=repeat.checked;};
  label.className='route-repeat';label.append(repeat,' Recomeçar a fila quando terminar');opts.append(label);
 }
 routeButtons(flatButton('Voltar aos ajudantes',()=>configureHelpers(d.origin)));
}
function syncItinerary(){
 const origin=Number(panel.dataset.itinerary);
 if(!origin)return;
 if(!helpers.itineraryRunning){routeDraft=null;routeReview(rememberRoute(origin),'Pronto! Os grãos ficaram nas docas dos campos.');return;}
 for(const line of panelBody.querySelectorAll('[data-worker]')){
  const st=helpers.itineraryStatus(line.dataset.worker);
  if(st)uiText(line,(st.id?'Campo '+st.id+' · ':'')+(simpleWork[st.kind]??HELPER_LABELS[st.kind]??'Esperando a vez'));
 }
}
function pauseHelpers(){
 implementHelper?.reset();largeRack?.raise();if(largeRack&&tractorPose)largeTools?.render(largeRack,tractorPose,.1);
 if(helpers.itineraryRunning){helpers.enableSequence(false);routeDraft=null;clearHelperCombine();save();return;}
 const id=helpers.activeId;if(id===null)return;
 helpers.enable(id,false);clearHelperCombine();save();
}
function syncFieldStatus(){
 if(!panel.open)return;
 if(panel.dataset.flourOrder){syncFlourOrder();return;}
 if(panel.dataset.trial){syncTrialDialog();return;}
 if(panel.dataset.itinerary){syncItinerary();return;}
 const helperId=Number(panel.dataset.helpers);if(helperId){syncHelperStatus(helperId);return;}
 const id=Number(panel.dataset.field);if(!id)return;
 syncHelperStatus(id);
 const p=farm.get(id);if(!p)return;
 const phase=farm.stage(p);
 if(phase!==panel.dataset.phase){inspect(id);return;}
 const node=panelBody.querySelector('.field-time'),seconds=farm.secondsLeft(p);
 if(node)uiText(node,seconds?seconds+' s até colher':'');
 const wet=irrigation&&panelBody.querySelector('.field-irrigation');if(wet)uiText(wet,irrigationStatus(p));
}
function storeView(){previousView={pos:camera.position.clone(),target:orbit.target.clone()};}
function enter(name,title){
 hideNotice();
 el('mecaVisor').hidden=true;el('mecaJump').hidden=name!=='meca';el('mecaArms').hidden=el('mecaEquip').hidden=el('mecaSawEquip').hidden=name!=='meca';mecaLeft.reset();mecaRight.reset();
 el('garageAccess').hidden=!garageAlive();el('vehicleRecover').hidden=!isSandbox||name==='walk';
 el('towCable').hidden=!(isSandbox&&['tracked','medium','tractor'].includes(name));syncTowButton();
 setQuickMenu(false);
 mode=name;op.dataset.mode=name;quickNoticeUntil=0;el('vehicleQuickNotice').hidden=true;exitNoticeUntil=0;
 uiText(el('exit'),name==='walk'?'Ver mapa da fazenda':name==='plane'?'Sair do avião':'Sair do veículo');orbit.enabled=false;drivingTouch.splitPedals(name==='raptor'||name==='utv');raptorPedals.reset();
 el('handChoose').hidden=true;el('backhoeMode').hidden=el('backhoeLegs').hidden=true;el('excSetup').hidden=name!=='excavator';el('auxTool').hidden=true;el('handTool').hidden=true;el('walkStick').hidden=name!=='walk';el('driveTouch').hidden=name==='walk'||name==='plane'||name==='excavator';planeControls.hidden=name!=='plane';el('planeTools').hidden=name!=='plane';el('hud').hidden=true;hint.hidden=true;op.hidden=false;
 uiText(el('operationTitle'),title);el('inspectWalk').hidden=name!=='walk';implement.hidden=name!=='drive'&&name!=='combine';unload.hidden=true;tractorCamera.hidden=true;for(const b of worksButtons)b.hidden=true;loaderTouch.reset();loaderKeys.clear();
 walkingTouch.reset();keys.clear();updateBoardButton();
}
function leave(reopen=false,parkOnFoot=false){
 if(towing.cable){releaseTow();save();}
 if(isSandbox){handActive=false;handCell=-1;handTools?.use(null,0);el('handChoose').hidden=true;}
 if(isCampaign){
  if(walk)campWalker={...walk};
  if(!parkOnFoot&&isCompact()&&Math.abs(compactDrive?.pose.speed??0)<=.24){
   const q=compactDrive.pose;
   for(const dx of [1,-1,2,-2])if(canWalk(q.x+dx,q.z)){campWalker={x:q.x+dx,z:q.z,yaw:0,pitch:-.32};break;}
  }
  careerHint=null;if(campMarker)campMarker.visible=false;el('handTool').classList.remove('campaign-next');el('inspectWalk').classList.remove('campaign-next');
  handActive=false;handCell=-1;handMotion=0;handTools?.use(null,0);el('handTool').hidden=true;
 }
 if(isRaptor()){
  if(raptorDrive.state.airborne||raptorDrive.state.recovering||raptorDrive.state.loopAngle!==null||Math.abs(raptorDrive.state.speed)>.22){raptorSay('Pare a picape antes de sair.');return;}
  delete document.body.dataset.raptorDriving;camera.up.copy(worldUp);
  for(const b of raptorControls)b.hidden=true;raptorRecover.hidden=true;
  raptorHeld.clear();raptorPointers.clear();raptorMesh.setInterior(false);setRaptorScreen();save();
 }
 if(isCompact()){
  if(Math.abs(compactDrive?.pose.speed??0)>.24){smallMessage('Solte o acelerador e pare antes de sair.');return;}
  compactDrive=null;compactRack?.raise();compactTools?.render(compactRack,compactHaul.pose,.1);compactHitch.hidden=compactTip.hidden=compactWork.hidden=yardGuide.hidden=true;save();
 }
 compactSwitch.hidden=cartUnload.hidden=true;
 if(isTruck()){
  if(!haul.active&&Math.abs(haul.pose?.speed??0)>.34){sayTruck('Solte o acelerador e pare antes de sair.');return;}
  truckDrive=null;truckMesh?.setInterior(false);truckMap.hidden=truckLoad.hidden=truckDrop.hidden=truckRoute.hidden=truckItem.hidden=true;
  save();
 }
 if(aux?.id==='meca'&&(aux.controller.jumping||aux.grip.held)){uiText(el('operationInfo'),'Aguarde o salto ou solte a carga antes de sair.');return;}
 if(aux?.id==='utv'&&(aux.pose.airborne||aux.pose.rigid?.up<.55||Math.abs(aux.pose.speed)>.24)){uiText(el('operationInfo'),'Pare o UTV em solo firme ou recupere-o para sair.');return;}
 if(aux?.id==='bike'&&(aux.pose.airborne||aux.pose.withinDeck||aux.pose.fallen||Math.abs(aux.pose.speed??0)>.24)){
  uiText(el('operationInfo'),aux.pose.fallen?'Recupere a moto para sair.':'Pare a moto em solo firme para sair.');return;
 }
 if(aux){
  if(aux.id==='meca'){aux.grip.saw.stop(true);aux.visual.saw.chips(null,1);aux.controller.stop();el('mecaVisor').hidden=true;el('mecaJump').hidden=el('mecaArms').hidden=el('mecaEquip').hidden=el('mecaSawEquip').hidden=true;}
  if(aux.id==='backhoe'){resetExcInputs();loaderTouch.reset();el('excControls').hidden=el('excScoop').hidden=earthJoystick.hidden=el('backhoeMode').hidden=el('backhoeLegs').hidden=true;}
  if(aux.id==='excavator'){aux.working=false;aux.goal=null;resetExcInputs();aux.controller?.stop?.();el('excControls').hidden=el('excScoop').hidden=el('excSetup').hidden=true;delete op.dataset.excWork;}
  aux.down=false;aux.visual.setInterior(false);
  if(['bike','utv'].includes(aux.id)){
   aux.visual.setOccupied(false);aux.pose=aux.controller.parkPose?.()??aux.pose;
   aux.controller.dispose?.();aux.controller=null;bikeRecover().hidden=true;
  }
  drawAux(aux,0,0);aux=null;el('auxTool').hidden=true;save();
 }
 if(mode==='plane'){
  if(planeState?.recovery>0){const r=recoveryRunway();if(r)recoverPlane(planeState,r,planeFloor);}
  if(!planeState?.ground||planeState.speed>.45){planeMessage('Pare no chão antes de sair.');return;}
  planeView=null;planeSpraying=false;planeMesh.interior(false);planeMesh.render(planeState,0,false,planeFloor(planeState.x,planeState.z));resetFlightTouch();
  planeControls.hidden=true;uiText(el('exit'),'Voltar');camera.up.set(0,1,0);save();
 }
 const id=drive?.id;
 if(tractorDrive){if(earth.mounted)tractor.configureLoader({arm:-.28,tilt:-.21});loaderTouch.reset();loaderKeys.clear();const {x,z,yaw}=tractorDrive.pose;tractorPose={x,z,yaw};tractorDrive=null;largeRack?.raise();largeTools?.render(largeRack,tractorPose,.1);largeHitch.hidden=largeWork.hidden=yardGuide.hidden=true;save();}
 if(drive){
  const dock=drive.dock;
  if(drive.visual&&(parkOnFoot||compactHaul?.pose)){
   clearParkedCombine();
   lastManualCombine={id:drive.id,x:drive.d.x,z:drive.d.z,yaw:drive.d.yaw};
   drive.visual.setInterior(false);drive.visual.setDockReady(false);
   const p=farm.get(drive.id);drive.visual.render({...gradeTractor(lastManualCombine,'combine'),down:false,load:p.tank/harvestTankCapacity(p)});
   parkedManual={visual:drive.visual,dock};
  }else{
   if(parkOnFoot&&isFieldTractor()){const {x,z,yaw}=drive.d;tractorPose={x,z,yaw};}
   drive.visual?.dispose();
  }
  drive=null;visual.setDriving(null);if(dock?.external)env.refreshAgriculture(dock);refresh();save();
 }
 tractorCam=null;applyVehicleSight(null,null);camera.fov=47;camera.updateProjectionMatrix();tractor.setInterior(false);tractor.root.visible=campOwned('tractor');tractor.render(gradeTractor(tractorPose));
 walk=null;lookDrag=null;mode='map';drivingTouch.reset();walkingTouch.reset();keys.clear();
 el('hud').hidden=false;hint.hidden=false;op.hidden=true;el('careerGuide').hidden=el('careerAction').hidden=el('careerCrop').hidden=el('careerFocus').hidden=el('boardVehicle').hidden=el('quickDetach').hidden=el('quickDetachLoader').hidden=el('vehicleQuickNotice').hidden=true;orbit.enabled=true;setQuickMenu(false);
 if(previousView){camera.position.copy(previousView.pos);orbit.target.copy(previousView.target);orbit.update();}
 previousView=null;
 if(reopen&&id)inspect(id);
}
function exitOperation(){
 if(isCoop){coopConfirmExit();return;}
 if(walk){leave();return;}
 if(mode==='map')return;
 const pose=aux?.controller?.pose??(mode==='plane'?planeState:isCompact()?compactDrive?.pose:
  mode==='drive'||mode==='combine'?drive?.d:tractorState());
 if(!pose)return;
 const note=text=>{exitNotice=text;exitNoticeUntil=last+2600;uiText(el('operationInfo'),text);};
 if(mode==='plane'&&(!pose.ground||pose.recovery>0||pose.speed>.45)){note('Pouse e pare o avião para sair.');return;}
 if(isRaptor()&&(pose.airborne||pose.recovering||pose.loopAngle!==null||pose.rigid&&(pose.rigid.deckContacts||pose.rigid.up<.55))){note('Espere a picape voltar ao chão e parar.');return;}
 if(mode==='utv'&&(pose.airborne||pose.rigid?.up<.55)){note('Pare o UTV em solo firme ou recupere-o.');return;}
 if(mode==='bike'&&(pose.fallen||pose.airborne||pose.withinDeck)){note(pose.fallen?'Recupere a moto para sair.':'Pare a moto em solo firme para sair.');return;}
 if(isTruck()&&haul.active){note('Pause a rota e pare o caminhão para sair.');return;}
 if(mode!=='plane'&&Math.abs(pose.speed??0)>(mode==='raptor'?.22:.24)){note('Pare o veículo para sair.');return;}
 const nearby=[['tractor',campOwned('tractor')?tractorPose:null],['compact',compactHaul?.pose],['truck',haul?.pose],
  ['raptor',ownsRaptor()?raptorDrive?.state:null],['combine',lastManualCombine],
  ...Object.entries(campAux).map(([id,v])=>[id,v.pose]),['combine',helperCombine?combinePark:null],['plane',planeState?.ground?planeState:null]];
 // Exclude the active/overlapping parked representation; the active shape is checked separately.
 const others=nearby.filter(([kind,p])=>p&&!(kind===mode&&Math.hypot(p.x-pose.x,p.z-pose.z)<.1));
 const attachedParts=[[compactRack,compactHaul?.pose],[largeRack,tractorDrive?.pose??tractorPose]];
 const safe=(x,z)=>pedestrianClear(x,z)&&!trailerOccupies(compactHaul?.trailer,x,z,.19)&&
    !attachedParts.some(([rack,at])=>rack&&(rack.ownOccupies(x,z)||rack.attached&&implementContains(rack.getPos(rack.attached,at),x,z)))&&
    !others.some(([kind,p])=>vehicleCovers(kind,p,x,z,.19));
 const spot=findVehicleExit(mode,pose,safe);
 if(!spot){note('Não há espaço livre ao lado. Estacione em outro ponto para sair.');return;}
 leave(false,true);
 if(mode!=='map')return;
 if(isCampaign)campWalker={...spot};
 startWalk(spot);save();
}
function startWalk(spawnPose=null){
 endLogisticsBuild();setMark(false);closePanel();storeView();
 const x=orbit.target.x,z=orbit.target.z,loc=canWalk(x,z)?{x,z}:map.spawn;
 walk=spawnPose?{...spawnPose}:isCampaign?{...campWalker}:{x:loc.x,z:loc.z,yaw:0,pitch:-.17};
 walk=safeWalkPose(walk);handActive=false;handCell=-1;
 enter('walk',isCampaign?'Campanha · A pé':'Exploração a pé');uiText(el('operationInfo'),'Analógico para andar · Arraste a visão para olhar');applyWalkCamera();if(isCampaign)campaignWalkStatus();else if(isSandbox)syncSandboxHand();updateBoardButton();
}
function canWalk(x,z){
 if(garageAlive()&&garageModel?.blocks(x,z))return false;
 if(sandboxTrees?.blocks(x,z,.18,env.treePresent)||env?.movedStoneObstacles(x,z,.18).some(q=>Math.hypot(x-q.a.x,z-q.a.z)<q.radius+.12))return false;
 const i=world.idx(Math.round(x),Math.round(z));
 if(i<0||(!isSandbox&&(world.grid[i]||world.publicRoads.buildings[i]))||(campHome?world.agroSolids.has(i):baseAgroBlock(i))||env.blocksCamera(x,z)||campHome&&houseBlocks(campHome,x,z))return false;
 return ((isSandbox||!world.waterAt(i))&&(riverTrial?.depth(x,z)??0)<.38)||(!isSandbox&&!!world.publicRoads.mask[i]);
}
function applyWalkCamera(){
 const {x,z,yaw,pitch}=walk,y=.92+(earth?.height(x,z)??0)+(campHome?houseFloor(campHome,x,z):0);
 camera.position.set(x,y,z);
 walkLook.set(x+Math.sin(yaw)*Math.cos(pitch),y+Math.sin(pitch),z-Math.cos(yaw)*Math.cos(pitch));camera.lookAt(walkLook);
}
function moveWalk(dt,dirs){
 const {x:a,forward:b}=walkingTouch.state.held?walkingTouch.state:walkKeyAxes(dirs);
 if(a||b){
  const s=Math.sin(walk.yaw),c=Math.cos(walk.yaw),v=dt*3.1;
  const dx=(a*c+b*s)*v,dz=(a*s-b*c)*v,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10));
  for(let i=0;i<n;i++){const x=walk.x+dx/n,z=walk.z+dz/n;if(pedestrianClear(x,walk.z))walk.x=x;if(pedestrianClear(walk.x,z))walk.z=z;}
 }
 applyWalkCamera();
 if(isCampaign){
  campaignHand();handMotion=Math.max(0,handMotion-dt);
  handTools?.use(handMotion?handShown:handActive?handJob(farm,farm.get(starterId)):null,Math.sin(handMotion/.25*Math.PI));
  campRefresh-=dt;if(campRefresh<=0){campRefresh=.12;campaignWalkStatus();}}
 if(isSandbox){sandboxHand();handMotion=Math.max(0,handMotion-dt);handTools?.use(handMotion?handShown:handActive?sandboxHandMode:null,Math.sin(handMotion/.25*Math.PI));}

}
function inspectAhead(){
 if(isCampaign&&campArrival==='house'){openHouseMural();return;}
 if(walk&&logistics){camera.getWorldDirection(walkAim);for(const d of [.7,1.4,2.1]){const i=world.idx(Math.round(walk.x+walkAim.x*d),Math.round(walk.z+walkAim.z*d));if(logistics.at(i)){inspectLogistics(i);return;}}}
 if(walk&&inspectHolidayAt(walk.x,walk.z,1.55))return;
 if(garageAlive()&&garageContains(garageSite,walk.x,walk.z,.9)){showGarage();return;}
 if(isCampaign){
  if(campaign.state().combine&&farm.get(starterId)?.stock&&campNear(campaignDockPoint(),1.95)){
   const out=farm.collect(starterId);
   if(out.ok){save();campaignWalkStatus();uiText(el('operationInfo'),out.quantity+' grãos no saco. Leve à moenda.');}
   return;
  }
  if(campaign.state().combine&&farm.get(starterId)&&campNear(lastManualCombine,2.45)){startDrive(starterId,'harvest');return;}
  if(campNear(campSites.mill)){campVisit=null;campaignMill();return;}
  if(campNear(campSites.market)){campVisit=null;campaignMarket();return;}
  if(campNear(campSites.shop)){campVisit=null;campaignShop();return;}
  if(campaign.state().tractor&&campNear(compactHaul.pose,2.6)){startCompact();return;}
  const nearby=campWalkVehicle();if(nearby){campStart(nearby);return;}
  const field=farm.at(Math.round(walk.x),Math.round(walk.z));if(field){campaignField(field.id);return;}
  campaignGuide();return;
 }
 const vehicle=campWalkVehicle();
 if(vehicle){campStart(vehicle);return;}
 camera.getWorldDirection(walkAim);
 for(const d of [1.7,.7,0,2.7,3.5]){
  const x=walk.x+walkAim.x*d,z=walk.z+walkAim.z*d,trialPoint=trialPointAt(x,z,.85);
  if(trialPoint&&Math.hypot(trialPoint.x-walk.x,trialPoint.z-walk.z)<3.6){showTrial(trialPoint.kind);return;}
  const p=farm.at(Math.round(x),Math.round(z));if(p){inspect(p.id);return;}
 }
 uiText(el('operationInfo'),'Chegue perto de um campo e olhe para ele.');
}
function moveFallenLogs(a,b){
 if(!sandboxTrees)return {blocked:false,moved:0};
 const free=(x,z)=>{
  const i=world.idx(Math.round(x),Math.round(z));
  return i>=0&&!world.waterAt(i)&&(isSandbox||world.land[i]==null)&&!world.grid[i]&&!world.publicRoads.buildings[i]&&!farm?.contains(i)&&!baseAgroBlock(i)&&!env.agricultureBlocked(i,x,z)&&!(riverTrial?.depth(x,z)>.15);
 };
 return sandboxTrees.pushLogs(a,b,{enabled:env.treePresent,free});
}
const TREE_FELLERS=new Set(['tractor','compact','medium','tracked','backhoe','excavator','grader','combine','truck','raptor','drive','meca']);
function fellVehicleTrees(kind,from,to){
 if(!isSandbox||!sandboxTrees||!TREE_FELLERS.has(kind)||!from||!to)return;
 const [width,nose,tail]=VEHICLE_BODY[kind];
 const felled=sandboxTrees.hitBody(from,to,{width,nose,tail,margin:.20,enabled:env.treePresent});
 for(const q of felled)env.refreshAgriculture({x:q.i,z:q.j,width:1,depth:1});
}
function heavyDriveWorld(kind){
 if(!isSandbox)return world;
 return Object.assign(Object.create(world),{agroBlockAt:(i,x,z)=>{
  if(i<0)return true;
  if(x===undefined||z===undefined){const p=world.coords(i);x=p.x;z=p.z;}
  return !heavyPointClear(kind,x,z);
 }});
}
function canTractor(x,z,yaw,ignoreDemolition=false,kind='tractor'){
 return canTractorOccupy(world,x,z,yaw,(i,a,b)=>{
  if(tractorObstacles(i,ignoreDemolition))return true;
  if(!isSandbox||!heavyGround)return !ignoreDemolition&&!!demolition?.blocks(a,b,.16);
  // Only the tracked bulldozer bypasses intact structure checks for its
  // separate demolition handler. All driven machines fell contacted trees.
  if(ignoreDemolition)return heavyGround.blocked(kind,a,b,.16)||sandboxTrees?.fallingBlocks(a,b,.16);
  return !heavyPointClear(kind,a,b,.16);
 });
}
function fleetTargets(except=null){
 if(!fleetDamage)return [];
 const targets=[];
 const add=(id,name,pose,root,contains,resistance=1,onBreak=null)=>{
  if(id===except||!pose||!root||campAux.meca?.grip?.held?.kind==='vehicle'&&campAux.meca.grip.held.id===id)return;
  targets.push({id,name,pose,root,contains,resistance,onBreak});
 };
 const vehicle=(id,name,p,root,resistance=1,onBreak=null)=>add(id,name,p,root,(x,z)=>vehicleCovers(id,p,x,z,.25),resistance,onBreak);
 const big=tractorDrive?.pose??tractorPose;
 vehicle('tractor',SET7_NAMES.tractor,big,tractor?.root,1.35,()=>pauseHelpers());
 vehicle('compact',SET7_NAMES.compact,compactHaul?.pose,compactMesh?.root,.8);
 const trailer=compactHaul?.trailer;
 add('trailer','Carretinha',trailer,compactMesh?.cart,(x,z)=>trailerOccupies(trailer,x,z,.22),.65,()=>{if(compactHaul.attached)compactHaul.hitch();});
 vehicle('truck',SET7_NAMES.truck,haul?.pose,truckMesh?.root,1.3,()=>haul.pause());
 vehicle('raptor','SET7 Raptor',raptorDrive?.state,raptorMesh?.root,1.15);
 vehicle('plane',SET7_NAMES.plane,planeState?.ground?planeState:null,planeMesh?.root,.65);
 vehicle('combine',SET7_NAMES.combine,helperCombine&&combinePark?combinePark:lastManualCombine,helperCombine?.root??parkedManual?.visual?.root,1.35,()=>pauseHelpers());
 for(const [id,v] of Object.entries(campAux))vehicle(id,v.spec.name,v.pose,v.visual.root,id==='meca'?2.2:id==='tracked'||id==='excavator'?1.5:1);
 for(const [prefix,rack,model,p] of [['small',compactRack,compactTools,compactHaul?.pose],['big',largeRack,largeTools,big]]){
  if(!rack||!model)continue;
  for(const id of rack.ids){
   const q=rack.getPos(id,p);
   add(prefix+':'+id,IMPLEMENTS[id].name+' · '+(prefix==='small'?'trator pequeno':'trator grande'),q,model.kit[id]?.group,
    (x,z)=>!!q&&implementContains(q,x,z),.6,()=>{rack.raise();if(prefix==='big')pauseHelpers();});
  }
 }
 const loader=tractor?.loaderRoot;
 if(loader&&earth?.stand&&(!earth.mounted||big)){const p=earth.mounted?big:earth.stand;
  add('loader','Pá carregadeira',p,loader,(x,z)=>{const dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),n=Math.sin(p.yaw);
   return Math.abs(dx*c-dz*n)<.8&&dx*n+dz*c>.1&&dx*n+dz*c<1.8;},.8);}
 return targets;
}
// Sandbox-only recovery tool. It can pull a separate parked body or a settled log;
// articulated trailers/implements and autonomous machines are deliberately excluded.
function towSource(){
 return aux&&['tracked','medium'].includes(aux.id)?{id:aux.id,pose:aux.pose,offset:-VEHICLE_BODY[aux.id][2]-.07}:
  tractorDrive?{id:'tractor',pose:tractorDrive.pose,offset:-1.05}:null;
}
function towClear(x,z,obstacles){
 const i=world.idx(Math.round(x),Math.round(z));
 if(i<0||x<.25||z<.25||x>world.W-1.25||z>world.H-1.25||env.blocksCamera(x,z)||demolition?.blocks(x,z,.16)||(riverTrial?.depth(x,z)??0)>.6)return false;
 return !obstacles.some(t=>t.contains(x,z));
}
function towVehicleTargets(source){
 const candidates=fleetTargets(source.id).filter(t=>{
  if(garage?.stored(t.id))return false;
  if(t.id==='truck')return !haul.active;
  if(t.id==='compact')return !compactHaul.attached&&!compactRack?.attached;
  if(t.id==='tractor')return !earth.mounted&&!largeRack?.attached&&helpers.activeId===null&&!helpers.itineraryRunning;
  return ['bike','utv','tracked','medium','grader','excavator'].includes(t.id);
 });
 return candidates.map(t=>{
  const body=VEHICLE_BODY[t.id],front=hitchPoint(t.pose,body[1]),rear=hitchPoint(t.pose,-body[2]),hitch=hitchPoint(source.pose,source.offset);
  const off=Math.hypot(front.x-hitch.x,front.z-hitch.z)<Math.hypot(rear.x-hitch.x,rear.z-hitch.z)?body[1]:-body[2];
  const anchor=()=>hitchPoint(t.pose,off),drag=t.resistance>1.2?.48:.65;
  return {id:t.id,name:t.name,anchor,drag,move(dx,dz,pull){
   const p=t.pose,q={...p,x:p.x+dx,z:p.z+dz,speed:0,steer:0};
   // The towed chassis gradually turns toward the cable; no instant yaw snap.
   const yaw=Math.atan2(pull.x-p.x,pull.z-p.z)+(off<0?Math.PI:0);
   const da=Math.atan2(Math.sin(yaw-p.yaw),Math.cos(yaw-p.yaw));
   const change=Math.hypot(dx,dz)*.24;
   q.yaw=p.yaw+Math.max(-change,Math.min(change,da));
   const obstacles=fleetTargets(t.id);
   const free=(x,z)=>towClear(x,z,obstacles)&&!sandboxTrees.blocks(x,z,.1,env.treePresent);
   // Sweep short substeps across the whole occupied rectangle, not just the center.
   const [w,f,r]=body;
   for(let u=-w;u<=w+.001;u+=w/2)for(let v=-r;v<=f+.001;v+=(f+r)/6){
    const x=q.x+u*Math.cos(q.yaw)+v*Math.sin(q.yaw),z=q.z-u*Math.sin(q.yaw)+v*Math.cos(q.yaw);
    if(!free(x,z)||Math.abs(earth.height(x,z)-earth.height(q.x,q.z))>1.1)return false;
   }
   Object.assign(p,q);
   if(campAux[t.id]){const v=campAux[t.id];v.pose=p;v.controller=null;drawAux(v,0,Math.hypot(dx,dz));}
   else if(t.id==='truck'){haul.tow(p);truckMesh.render(gradeTractor(p,'truck'),Math.hypot(dx,dz),haul.cargo);}
   else if(t.id==='compact'){compactHaul.moved(p);drawCompact(.016,Math.hypot(dx,dz));}
   else if(t.id==='tractor'){tractorPose=p;tractor.render(gradeTractor(p));}
   return true;
  }};
 });
}
function towTargets(source){
 const hitch=hitchPoint(source.pose,source.offset),list=towVehicleTargets(source);
 for(const q of sandboxTrees.query(hitch.x,hitch.z,MAX_TOW_REACH)){
  if(q.age<1.15)continue;
  const far=Math.hypot(q.x+Math.sin(q.yaw)*q.length-hitch.x,q.z+Math.cos(q.yaw)*q.length-hitch.z)<Math.hypot(q.x-hitch.x,q.z-hitch.z);
  const anchor=()=>({x:q.x+(far?Math.sin(q.yaw)*q.length:0),z:q.z+(far?Math.cos(q.yaw)*q.length:0)});
  list.push({id:'log:'+q.id,name:'Tronco caído',anchor,drag:.78,move:(dx,dz)=>{const obstacles=fleetTargets();return sandboxTrees.towLog(q.id,dx,dz,{enabled:env.treePresent,free:(x,z)=>towClear(x,z,obstacles)});}});
 }
 return list.map(t=>({...t,distance:Math.hypot(t.anchor().x-hitch.x,t.anchor().z-hitch.z)}))
  .filter(t=>t.distance<=MAX_TOW_REACH&&towReach(source.pose,t.anchor())).sort((a,b)=>a.distance-b.distance);
}
function syncTowButton(){
 const b=el('towCable');
 if(!b)return;
 uiText(b,towing.cable?'Soltar cabo':'Engatar cabo');
 b.setAttribute('aria-pressed',String(!!towing.cable));
 if(towing.cable&&towBlocked)uiText(el('operationInfo'),'Cabo esticado · carga bloqueada. Solte ou mude de direção.');
}
function releaseTow(){towing.release();towBlocked=false;if(towLine)towLine.visible=false;syncTowButton();}
function openTow(){
 const s=towSource();if(!s)return;
 if(Math.abs(s.pose.speed??0)>.22){uiText(el('operationInfo'),'Pare o trator para mexer no cabo.');return;}
 if(towing.cable){releaseTow();save();return;}
 if(s.id==='tractor'&&(largeRack?.attached||earth.mounted)){uiText(el('operationInfo'),'Desengate os implementos antes de usar o cabo.');return;}
 if(aux?.down){uiText(el('operationInfo'),'Levante o implemento antes de engatar.');return;}
 showPanel('Cabo de reboque');
 lines('Aproxime a traseira do trator de uma máquina parada ou de um tronco. Engate e acelere devagar. O cabo puxa, nunca empurra.');
 const targets=towTargets(s);
 if(!targets.length)lines('Nenhuma carga ao alcance atrás do trator (até 6 células).');
 for(const t of targets)panelBody.append(button(t.name+' · '+t.distance.toFixed(1)+' células',()=>{
  if(towing.attach(s.pose,t.anchor(),s.offset,t)){towBlocked=false;closePanel();setQuickMenu(false);syncTowButton();drawTowCable();}
 }));
 panelBody.append(button('Voltar',closePanel));
}
function towStep(a,b){
 if(!towing.cable)return true;
 towBlocked=!towing.step(a,b);
 return !towBlocked;
}
function drawTowCable(){
 if(!isSandbox||!towing.cable){if(towLine)towLine.visible=false;return;}
 const s=towSource();if(!s){releaseTow();return;}
 const a=hitchPoint(s.pose,s.offset),b=towing.cable.target.anchor();
 if(!towLine){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(17*3),3));
  towLine=new T.Line(g,new T.LineBasicMaterial({color:0xe6bf50}));towLine.frustumCulled=false;scene.add(towLine);
 }
 const d=Math.hypot(a.x-b.x,a.z-b.z),slack=Math.min(.45,Math.max(0,towing.cable.length-d)*.4);
 const y0=earth.height(a.x,a.z)+.38,y1=earth.height(b.x,b.z)+(towing.cable.target.id.startsWith('log:')?.14:.32);
 const attr=towLine.geometry.attributes.position;
 for(let i=0;i<=16;i++){const t=i/16,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  attr.setXYZ(i,x,Math.max(earth.height(x,z)+.06,y0+(y1-y0)*t-4*t*(1-t)*slack),z);}
 attr.needsUpdate=true;towLine.material.color.setHex(towBlocked?0xee653e:0xe6bf50);towLine.visible=true;
}
function syncFleetDamage(){
 if(!fleetDamage)return;
 for(const t of fleetTargets())fleetDamage.visual(t.id,t.root);
 // While airborne the plane is no longer a collision target, but retains its visual.
 if(planeMesh)fleetDamage.visual('plane',planeMesh.root);
}
function fleetGuard(id){
 if(garage?.stored(id)){announce('Veículo guardado. Abra Veículos → Garagem e retire-o.');if(panel.open)lines('Retire o veículo na garagem primeiro.');return true;}
 if(!fleetDamage?.broken(id))return false;
 announce('Máquina destruída. Abra Veículos → Reparar máquinas e implementos.');
 if(panel.open)lines('Máquina destruída. Repare no menu Veículos.');
 return true;
}
function repairFleet(){
 const targets=fleetTargets();
 const damaged=fleetDamage.snapshot().map(([id])=>({id,name:targets.find(t=>t.id===id)?.name??SET7_NAMES[id]??id}));
 showPanel('Reparar máquinas e implementos');
 lines('No Sandbox, reparos são gratuitos. O terreno modificado e as cargas não são reiniciados.');
 for(const t of damaged){
  panelBody.append(button('Reparar '+t.name,()=>{fleetDamage.repair(t.id);syncFleetDamage();save();repairFleet();}));
 }
 if(!damaged.length)lines('Todas as máquinas disponíveis estão em condições de uso.');
 panelBody.append(button('Voltar aos veículos',showVehicles));
}
function fleetImpact(a,b,speed,kind='tracked'){
 if(!fleetDamage)return true;
 const length=kind==='grader'?2.55:kind==='excavator'?1.5:kind==='tracked'?1.24:1.04;
 const wide=kind==='excavator'||kind==='grader'?1:kind==='tracked'?.78:.6;
 const f=(speed>=0?1:-1)*length,force=Math.abs(speed)*1.6+.55;
 const docking=kind==='tractor'&&!earth.mounted&&earth.stand&&Math.abs(speed)<.46&&
  hitchMatch(b,earth.stand).angle<.12&&hitchMatch(b,earth.stand).distance<1.6&&
  (b.x-earth.stand.x)*Math.sin(earth.stand.yaw)+(b.z-earth.stand.z)*Math.cos(earth.stand.yaw)<.12;
 const targets=fleetTargets(kind).filter(t=>!(kind==='tractor'&&(t.id==='loader'&&(earth.mounted||docking)||t.id==='big:'+largeRack?.attached)));
 let blocked=false,changed=false,destroyed=false;
 for(const side of [-wide,0,wide]){
  const point=p=>({x:p.x+side*Math.cos(p.yaw)+f*Math.sin(p.yaw),z:p.z-side*Math.sin(p.yaw)+f*Math.cos(p.yaw)});
  const p=point(a),q=point(b);
  const local=targets.filter(t=>Math.abs(earth.height(t.pose.x,t.pose.z)-earth.height(q.x,q.z))<1.1);
  const r=fleetDamage.impact(p,q,force,local);blocked||=r.blocked;
  if(r.changed.length)changed=true;
  if(r.destroyed.length){destroyed=true;uiText(el('operationInfo'),'Máquina destruída · reparo disponível no menu Veículos.');}
 }
 if(changed)syncFleetDamage();if(destroyed)save();
 return !blocked;
}
function trackedImpact(a,b,speed){
 if(!demolition)return true;
 if(!fleetImpact(a,b,speed))return false;
 const forward=speed>=0?1.25:-1.22,force=Math.abs(speed)*1.6+.55;
 let blocked=false;
 for(const side of [-.72,0,.72]){
  const point=p=>({x:p.x+side*Math.cos(p.yaw)+forward*Math.sin(p.yaw),z:p.z-side*Math.sin(p.yaw)+forward*Math.cos(p.yaw)});
  const result=demolition.hit(point(a),point(b),force,.34,{climbLimit:HEAVY_GROUND.tracked.limit});
  blocked||=result.blocked;
  for(const id of result.destroyed){
   const o=demolition.objects.get(id),q=o.bounds;
   env.refreshAgriculture({x:q.x0-2,z:q.z0-2,width:q.x1-q.x0+4,depth:q.z1-q.z0+4});
   syncAux('Estrutura demolida · entulho no solo');
   save();
  }
 }
 return !blocked;
}
function tractorObstacles(i,ignoreDemolition=false){
 if(baseAgroBlock(i)&&!(ignoreDemolition&&world.agroSolids.has(i)&&demolition?.blocks(world.coords(i).x,world.coords(i).z,.4,{rubble:false})))return true;
 if(!riverTrial||i<0)return false;const {x,z}=world.coords(i);return riverTrial.depth(x,z)>.43;
}
function gradeTractor(p,kind='tractor'){
 if(!earth||!p)return p;
 const a=Math.sin(p.yaw),b=Math.cos(p.yaw),h=earth.height;
 const at=(x,z)=>h(p.x+x*b+z*a,p.z-x*a+z*b);
 const fl=at(-.5,.64),fr=at(.5,.64),rl=at(-.5,-.60),rr=at(.5,-.60);
 const base={...p,ground:(fl+fr+rl+rr)*.25,
  pitch:-Math.atan2((fl+fr-rl-rr)*.5,1.24),roll:Math.atan2((fr+rr-fl-rl)*.5,1),
  cutGround:at(0,1.74)};
 return heavyGround?.support(kind,p,base)??base;
}
function tractorState(){
 if(aux)return aux.controller.pose;
 if(isRaptor())return raptorDrive.state;
 if(isTruck())return haul.pose;
 if(isCompact())return compactHaul.pose;
 if(isCombine())return drive.d;
 return tractorDrive?.pose??(isFieldTractor()?{x:drive.d.x,z:drive.d.z,yaw:drive.d.yaw,steer:drive.d.steer,tool:drive.tool,down:drive.d.down}:tractorPose);
}
function applyVehicleSight(eye,target){
 env.setVehicleSight(eye,target);
 for(const {branch,cells} of woodGroups){
  if(!eye){branch.visible=true;continue;}
  const dx=target.x-eye.x,dz=target.z-eye.z,dy=target.y-eye.y,n=dx*dx+dz*dz;
  branch.visible=!cells.some(c=>{
   const x=c.x-eye.x,z=c.z-eye.z;
   const t=n<.001?0:Math.min(1,Math.max(0,(x*dx+z*dz)/n));
   return eye.y+dy*t<5.35&&(x-t*dx)**2+(z-t*dz)**2<1.42**2;
  });
 }
}
function applyTractorCamera(dt,instant=false){
 if(!tractorCam)return;
 const p=tractorState(),yaw=p.yaw+tractorCam.look+(aux?.id==='excavator'?aux.arm.swing:0);
 const stunt=isRaptor()&&(p.loopAngle!=null||p.airRotation||p.rigid?.deckContacts);
 if(p.rigid){
  const prev=tractorCam.followYaw??p.yaw;
  const a=Math.atan2(Math.sin(p.yaw-prev),Math.cos(p.yaw-prev));
  tractorCam.followYaw=instant?p.yaw:prev+Math.max(-dt*2.8,Math.min(dt*2.8,a));
 }
 const grading=aux?.id==='grader',meca=aux?.id==='meca';
 const backhoeing=aux?.id==='backhoe',backRear=backhoeing&&aux.station==='rear';
 const excavating=aux?.id==='excavator';
 const grad=isRaptor()?0:(p.bikePhysics||mode==='utv')?p.bodyY:meca?aux.controller.frame().bodyY:grading||excavating||backhoeing?aux.visual.root.position.y:(earth?.height(p.x,p.z)??0);
 const first=tractorCam.first,followYaw=(p.rigid?tractorCam.followYaw:p.yaw)+tractorCam.orbit+(excavating?aux.arm.swing:backRear?Math.PI:0),combine=isCombine();
 const model=aux?.visual??(isRaptor()?raptorMesh:isTruck()?truckMesh:isCompact()?compactMesh:combine?drive.visual:tractor);
 const portrait=camera.aspect<.93,raptorView=isRaptor()?raptorCameraSpeed(stunt?0:p.speed,portrait,first):null;
 const fov=raptorView?.fov??(first?(meca?(portrait?85:68):(portrait?72:62)):(portrait?53:47));
 const lens=isRaptor()&&!instant?camera.fov+(fov-camera.fov)*Math.min(1,dt*7):fov;
 if(Math.abs(camera.fov-lens)>.01){camera.fov=lens;camera.updateProjectionMatrix();}
 model.setInterior(first);camera.up.copy(worldUp);if(meca)el('mecaVisor').hidden=!first;
 if(first){
  model.eye(eyes,backRear,portrait);camera.position.copy(eyes);
  front.set(Math.sin(yaw)*Math.cos(tractorCam.pitch),Math.sin(tractorCam.pitch),Math.cos(yaw)*Math.cos(tractorCam.pitch));
  if(meca||stunt||p.rigid||p.bikePhysics||grading||excavating||backhoeing){front.set(Math.sin(tractorCam.look+(backRear?Math.PI:0))*Math.cos(tractorCam.pitch),Math.sin(tractorCam.pitch),Math.cos(tractorCam.look+(backRear?Math.PI:0))*Math.cos(tractorCam.pitch)).applyQuaternion(meca?model.body.getWorldQuaternion(cameraVehicleQ):excavating?model.upper.getWorldQuaternion(cameraVehicleQ):model.root.quaternion);
   camera.up.applyQuaternion(meca||excavating?cameraVehicleQ:model.root.quaternion);}
  camera.lookAt(cameraTarget.copy(eyes).add(front));applyVehicleSight(null,null);
 }else{
  offset.set(meca?2.05:backhoeing?1.65:excavating?1.84:grading?1.55:combine?1.12:mode==='bike'?.53:.85,meca?(portrait?6.0:5.1):backhoeing?(portrait?3.65:2.95):excavating?(portrait?3.8:3.05):grading?(portrait?3.55:2.85):combine?(portrait?3.1:2.7):isRaptor()?(portrait?3.55:2.72):isTruck()?(portrait?2.92:2.38):mode==='bike'?(portrait?2.18:1.69):(portrait?2.56:2.04),meca?(portrait?-10.8:-8.8):backhoeing?(portrait?-8.2:-6.1):excavating?(portrait?-7.95:-5.65):grading?(portrait?-7.6:-5.95):combine?(portrait?-6.05:-4.63):isRaptor()?(portrait?-6.9:-5.66)+raptorView.followTightening:isTruck()?(portrait?-5.65:-4.24):mode==='bike'?(portrait?-4.36:-3.18):(portrait?-5.14:-3.52));
  if(tractorCam.elevation){
   const horizontal=Math.hypot(offset.x,offset.z),radius=offset.length();
   const elevation=Math.max(.10,Math.min(1.22,Math.atan2(offset.y,horizontal)+tractorCam.elevation));
   const scale=radius*Math.cos(elevation)/Math.max(.001,horizontal);
   offset.x*=scale;offset.z*=scale;offset.y=radius*Math.sin(elevation);
  }
  offset.applyAxisAngle(worldUp,followYaw);
  eyes.set(p.x,.31+grad+(isRaptor()?(p.loopY+p.bodyY)*.79:0),p.z).add(offset);
  if(!canWalk(eyes.x,eyes.z))eyes.y+=.8;
  camera.position.lerp(eyes,instant?1:Math.min(1,dt*7));
  cameraTarget.set(p.x+Math.sin(p.yaw)*(backRear?-1.0:.28),meca?2.38+grad:isRaptor()?.79+p.bodyY+p.loopY:.68+grad,p.z+Math.cos(p.yaw)*(backRear?-1.0:.28));camera.lookAt(cameraTarget);
  applyVehicleSight(combine||isTruck()||isCompact()||isRaptor()?camera.position:null,combine||isTruck()||isCompact()||isRaptor()?cameraTarget:null);
 }
}
function beginTractorView(){
 tractorCam={first:false,look:0,pitch:aux?.id==='meca'?-.19:-.37,orbit:0,elevation:0};
 uiText(tractorCamera,'Câmera: 3ª pessoa');tractorCamera.hidden=false;tractorCamera.setAttribute('aria-pressed','false');
 applyTractorCamera(.016,true);
}
function toggleTractorCamera(){
 if(!hasVehicleView()||!tractorCam)return;
 tractorCam.first=!tractorCam.first;
 tractorCamera.setAttribute('aria-pressed',String(tractorCam.first));
 uiText(tractorCamera,tractorCam.first?'Câmera: 1ª pessoa':'Câmera: 3ª pessoa');
 applyTractorCamera(.016,true);
}
function toolYardNote(yard,pose){
 if(!yard||!pose)return '';
 const dx=yard.x-pose.x,dz=yard.z-pose.z,d=Math.hypot(dx,dz);
 if(d<4.5)return 'Pátio à vista. Dê ré até o engate.';
 const a=pose.yaw-Math.atan2(dx,dz),dir=Math.cos(a)>.65?'à frente':Math.sin(a)>.28?'à direita':Math.sin(a)<-.28?'à esquerda':'atrás';
 return 'Pátio a '+Math.round(d)+' células '+dir+'.';
}
function toolLabel(rack,pose){
 const s=rack.status(pose,false);
 return s.id?(s.detach?'Desengatar ':'Engatar ')+IMPLEMENTS[s.id].name:'Engate do implemento';
}
function largeSay(text){largeNotice=2.5;uiText(el('operationInfo'),text);}
const compactAutoHitch=createAutoHitch(),largeAutoHitch=createAutoHitch(),loaderAutoHitch=createAutoHitch();
function rearCandidates(rack,p,ready,attach){
 return (rack?.ids??[]).map(id=>({id,pin:rack.pinFor(p),socket:rack.getPos(id,p),
  ready:ready&&rack.status(p,false).ok&&rack.status(p,false).id===id,attach:()=>attach(id)}));
}
function updateLargeAutoHitches(p,enabled=true){
 if(!largeRack||!earth||!p)return;
 const rear=rearCandidates(largeRack,p,!largeRack.attached&&!towing.cable&&!fleetDamage?.broken('tractor'),id=>{
  const r=largeRack.hitch(p,false);if(!r.ok)return false;
  largeTools.render(largeRack,p);largeSay(r.reason);save();return largeRack.attached===id;
 });
 largeAutoHitch.update(rear,p.speed??0,enabled&&!saveLocked);
 const stand=earth.stand;
 // The parked loader model shares the tractor's origin at the marked stand.
 loaderAutoHitch.update([{id:'loader',pin:p,socket:stand,
  ready:!!stand&&!earth.mounted&&!towing.cable&&!fleetDamage?.broken('loader')&&!fleetDamage?.broken('tractor'),
  attach:()=>{const r=earth.hitch(p);if(!r.ok)return false;tractor.setLoader(earth.mounted,stand);loaderTouch.reset();largeSay(r.message);save();return earth.mounted;}
 }],p.speed??0,enabled&&!saveLocked);
}
function updateCompactAutoHitch(p,enabled=true){
 if(!compactRack||!compactHaul||!p)return;
 const t=compactHaul.trailer,ready=!compactRack.attached&&!compactHaul.attached&&!fleetDamage?.broken('compact')&&compactTipTime<=0;
 const rear=rearCandidates(compactRack,p,ready,id=>{
  const r=compactRack.hitch(p,false);if(!r.ok)return false;compactWorkNote='';smallMessage(r.reason);save();return compactRack.attached===id;
 });
 if(t)rear.push({id:'trailer',pin:compactRack.pinFor(p),socket:{x:t.x+Math.sin(t.yaw)*1.02,z:t.z+Math.cos(t.yaw)*1.02,yaw:t.yaw},
  ready:ready&&!fleetDamage?.broken('trailer'),attach:()=>{const r=compactHaul.hitch();if(!r.ok)return false;compactWorkNote='';smallMessage(r.reason);save();return compactHaul.attached;}});
 compactAutoHitch.update(rear,p.speed??0,enabled&&!saveLocked);
}
function applyLargeHitch(){
 if(towing.cable){largeSay('Solte o cabo antes de engatar um implemento.');return;}
 if(!tractorDrive)return;
 const detached=largeRack.attached,r=largeRack.hitch(tractorDrive.pose,false);
 if(r.ok){if(detached)largeAutoHitch.hold(detached);largeTools.render(largeRack,tractorDrive.pose);save();}
 largeSay(r.reason);syncLargeHud();
}
function applyLargeWork(){
 if(towing.cable){largeSay('Solte o cabo antes de baixar o implemento.');return;}
 if(!tractorDrive)return;
 const r=largeRack.toggle(tractorDrive.pose);largeSay(r.reason);syncLargeHud();
}
function showToolsYard(yard){
 if(!yard)return;
 if(mode!=='map'){const p=isCompact()?compactHaul.pose:tractorDrive?.pose;const message=toolYardNote(yard,p);if(isCompact())smallMessage(message);else if(tractorDrive)largeSay(message);return;}
 closePanel();setMark(false);viewAt(yard.x,yard.z,8);
 announce('Pátio: dê ré devagar, alinhe os engates e pare. O encaixe é automático.');
}
function syncLargeHud(mud='',work=''){
 if(!tractorDrive)return;
 const p=tractorDrive.pose,s=largeRack.status(p,false);
 uiText(largeHitch,toolLabel(largeRack,p));
 largeHitch.disabled=!s.ok;largeHitch.title=s.reason;
 largeWork.hidden=!largeRack.attached;largeWork.disabled=Math.abs(p.speed)>.24;
 if(largeRack.attached)uiText(largeWork,(largeRack.lowered?'Levantar ':'Baixar ')+IMPLEMENTS[largeRack.attached].name);
 if(largeNotice<=0)uiText(el('operationInfo'),mud||work||(largeRack.attached?
  IMPLEMENTS[largeRack.attached].name+(largeRack.lowered?' baixado · avance no campo.':' engatado · baixe no campo.') :s.id?s.reason||'Pare junto ao engate.':toolYardNote(largeYard,p)));
}
function syncEarthHud(){
 if(!tractorDrive)return;
 const s=earth.stand,p=tractorDrive.pose;
 loaderHitch.hidden=!s||Math.hypot(s.x-p.x,s.z-p.z)>5;
 loaderHitch.disabled=!loaderAtStand(s,p)||(earth.mounted&&earth.amount>0)||!earth.mounted&&!!fleetDamage?.broken('loader');
 uiText(loaderHitch,earth.mounted?'Deixar pá no pátio':'Engatar pá');
 earthJoystick.hidden=!earth.mounted||!!fleetDamage?.broken('loader');
 scoopButton.hidden=!earth.mounted||!!fleetDamage?.broken('loader');
 scoopButton.disabled=earth.amount>=EARTH_CAPACITY;
 uiText(scoopButton,earth.amount>=EARTH_CAPACITY?'Concha cheia · 100%':'Recolher · '+Math.round(earth.amount/EARTH_CAPACITY*100)+'%');
 guidanceEarth.hidden=!earth.stand||earth.mounted;
 uiText(el('loaderAmount'),Math.round(earth.amount/EARTH_CAPACITY*100)+'%');
}
function applyLoaderHitch(){
 if(towing.cable){largeSay('Solte o cabo antes de engatar a pá.');return;}
 if(!tractorDrive||!earth.mounted&&fleetDamage?.broken('loader'))return;
 const detached=earth.mounted,r=earth.hitch(tractorDrive.pose);
 if(r.ok){if(detached)loaderAutoHitch.hold('loader');tractor.setLoader(earth.mounted,earth.stand);loaderTouch.reset();save();}
 largeSay(r.message);syncEarthHud();
}
function loaderMouthDown(){
 tractor.bucketFrame.updateWorldMatrix(true,false);
 const m=tractor.bucketFrame.matrixWorld.elements;
 return m[9]/Math.hypot(m[8],m[9],m[10])<-.48;
}
function workEarth(manual=false,from=null,points=null,limit=manual?10:5){
 if(!tractorDrive||!earth.mounted||fleetDamage?.broken('loader'))return 0;
 if(!points)points=tractor.bucketEdge(loaderEdgeB);
 if(manual&&loaderMouthDown()){largeSay('Recolha um pouco a concha para segurar a terra.');return 0;}
 const out=collectSoil(earth,from??points,points,{limit,margin:.19});
 if(manual){largeSay(out.gained?'Terra recolhida. Levante a concha para transportar.':out.reason==='air'?'Encoste a borda ou um dos cantos da pá no solo.':'Confira a capacidade da concha ou se existe um obstáculo físico.');if(out.gained)save();}
 return out.gained;
}
function earthHint(){
 if(!tractorDrive||!earth.stand)return;
 const p=tractorDrive.pose,q=earth.stand;
 const dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz),a=p.yaw-Math.atan2(dx,dz);
 const side=Math.cos(a)>.64?'à frente':Math.cos(a)<-.64?'atrás':Math.sin(a)>.1?'à direita':'à esquerda';
 largeSay(dist<3?'Pare na vaga amarela, voltado para a pá.':'Pátio da pá a '+Math.round(dist)+' células '+side+'.');
}
function startTractor(request){
 if(fleetGuard('tractor'))return;
 if(isCampaign&&!campOwned('tractor'))return;
 if(isCampaign&&!campNearVehicle('tractor')){campLocateVehicle('tractor');return;}
 if(mode!=='map'){leave();if(mode!=='map')return;}
 bigTraction=createMudTraction(mudPatches,'tractor');largeNotice=loaderDigCredit=0;
 pauseHelpers();
 setMark(false);closePanel();storeView();
 tractorDrive=createTractorDrive(tractorPose,(x,z,yaw)=>{fellVehicleTrees('tractor',tractorDrive?.pose??tractorPose,{x,z,yaw});return canTractor(x,z,yaw)&&(isSandbox||!largeRack.movementBlock({x,z,yaw},tractorDrive?.pose??tractorPose));},
  {beforeMove:(a,b,s)=>pushWithLoader(a,b,s)&&towStep(a,b),afterMove(p,travel){if(travel>.0001){const r=largeRack.work(farm,p,isSandbox);if(isSandbox)noteFreeWork(r);else compactDirty||=!!r.changed;if(r.reason&&largeNotice<=0)largeSay(r.reason);}}});
 enter('tractor',SET7_NAMES.tractor);tractor.root.visible=true;largeHitch.hidden=false;yardGuide.hidden=!largeYard;
 largeAutoHitch.reset();loaderAutoHitch.reset();updateLargeAutoHitches(tractorDrive.pose,false);
 tractor.render(gradeTractor(tractorDrive.pose));beginTractorView();syncLargeHud();syncEarthHud();
 if((request==='plow'||request==='seed')&&largeRack.attached!==request)largeSay('Para este serviço, engate '+(request==='plow'?'o arado.':'a semeadeira.')+' '+toolYardNote(largeYard,tractorDrive.pose));
}
let loaderSweep=null;
function pushWithLoader(from,to,speed){
 if(!fleetImpact(from,to,speed,'tractor'))return false;
 if(!sandboxTrees||!earth.mounted||!loaderSweep)return true;
 const {u,v,y}=loaderSweep;
 const edge=p=>({x:p.x+u*Math.cos(p.yaw)+v*Math.sin(p.yaw),z:p.z-u*Math.sin(p.yaw)+v*Math.cos(p.yaw),y:y+earth.height(p.x,p.z)});
 const logs=moveFallenLogs(edge(from),edge(to));
 if(logs.blocked)largeSay('Tronco preso. Contorne e empurre pelo outro lado.');
 else if(logs.moved)largeSay('Tronco deslocado · continue empurrando para liberar a terra.');
 return !logs.blocked;
}
function moveTractor(dt,dirs){
 if(aux){moveAux(dt,dirs);return;}
 const {throttle,turn}=vehicleAxes(dirs,drivingTouch.state),pose=tractorDrive.pose;
 const grip=bigTraction.step(pose,dt,throttle),s=loaderTouch.state;
 let digging=false,loaderPressure=false,opening=false;loaderSweep=null;
 if(earth.mounted&&!fleetDamage?.broken('loader')){
  const lift=s.held?s.forward:Number(loaderKeys.has('KeyI'))-Number(loaderKeys.has('KeyK'));
  const tip=s.held?s.x:Number(loaderKeys.has('KeyL'))-Number(loaderKeys.has('KeyJ'));
  const p=gradeTractor(pose);
  tractor.bucketEdge(loaderEdgeA);
  loaderPressure=lift<-.06||tip<-.06;opening=tip>.06;
  tractor.controlLoader(lift,tip,dt,p.ground,p.cutGround,p.pitch);
  if(sandboxTrees)tractor.render({...p,travel:0,dt:0});
  tractor.bucketLip(lip);
  if(sandboxTrees){
   const dx=lip.x-pose.x,dz=lip.z-pose.z,c=Math.cos(pose.yaw),sn=Math.sin(pose.yaw);
   loaderSweep={u:dx*c-dz*sn,v:dx*sn+dz*c,y:lip.y-earth.height(pose.x,pose.z)};
  }
  digging=loaderEdgeA.some(q=>q.y-earth.height(q.x,q.z)<=.20)&&!loaderMouthDown();
 }
 const travel=tractorDrive.update(dt,digging?Math.min(.42,grip.throttle):grip.throttle*(towing.cable?.target?.drag??1),turn),p=tractorDrive.pose;
 updateLargeAutoHitches(p);
 tractor.render({...gradeTractor(p),travel:travel+Math.sign(throttle)*grip.spin,dt});
 if(earth.mounted&&!fleetDamage?.broken('loader')){
  const points=tractor.bucketEdge(loaderEdgeB);
  const pressure=(travel>.002||loaderPressure)&&!(opening&&loaderMouthDown());
  if(pressure&&earth.amount<EARTH_CAPACITY){
   loaderDigCredit=Math.min(7,loaderDigCredit+dt*(isSandbox?54*Math.max(.12,Math.min(1,Math.max(Math.abs(grip.throttle),Math.abs(s.forward),Math.abs(s.x)))):72));const limit=Math.floor(loaderDigCredit);
   if(limit){loaderDigCredit-=limit;workEarth(false,loaderEdgeA,points,limit);}
  }else loaderDigCredit=0;
 }
 largeNotice-=dt;
 largeTools.render(largeRack,p,dt,travel);
 if(earth.mounted)syncLargeHud(mudStatusText[grip.state],digging?(isSandbox?'Pá baixa · empurre troncos ou recolha terra':'Pá no solo · avance devagar para recolher'):'Analógico da pá · ↑ levantar · → despejar');
 else syncLargeHud(mudStatusText[grip.state]);
 syncEarthHud();applyTractorCamera(dt);
}
function combineFieldSpace(plot,x,z,yaw,helper=false){
 // Tight working area plus headlands, only where the base map is safe.
 if(!helper&&!garageTransit&&!isCampaign&&(x<plot.x-2.4||z<plot.z-2.4||x>plot.x+plot.width+1.4||z>plot.z+plot.depth+1.4))return false;
 const land=isSandbox&&heavyGround?{...world,agroBlockAt:(i)=>baseAgroBlock(i)}:world;
 return canCombineCross(land,x,z,yaw,(a,b)=>(isSandbox&&heavyGround&&!heavyPointClear('combine',a,b))||trailerOccupies(compactHaul?.trailer,a,b,.035)||
  isCampaign&&(vehicleCovers('compact',compactHaul?.pose,a,b,.035)||compactRack?.ownOccupies(a,b)));
}
function fieldTractorSpace(plot,x,z,yaw){
 return x>=plot.x-2.45&&z>=plot.z-2.45&&x<=plot.x+plot.width+1.45&&z<=plot.z+plot.depth+1.45&&canTractor(x,z,yaw);
}
function fieldVehiclePose(p,combine){
 const choices=[
  {x:p.x+.42,z:p.z-1.45,yaw:0},{x:p.x+.42,z:p.z+p.depth+.23,yaw:Math.PI},
  {x:p.x-1.42,z:p.z+.42,yaw:Math.PI*.5},{x:p.x+p.width+.3,z:p.z+.42,yaw:-Math.PI*.5}
 ];
 for(let z=0;z<p.depth;z++)for(let x=0;x<p.width;x++)if(x<3||z<3)choices.push({x:p.x+x,z:p.z+z,yaw:0});
 const safe=combine?combineFieldSpace:fieldTractorSpace;
 return choices.find(q=>safe(p,q.x,q.z,q.yaw))??null;
}
function campaignDockPoint(){
 const dock=parkedManual?.dock??drive?.dock;
 return dock?{x:dock.centerX,z:dock.centerZ}:null;
}
function chooseCampaignDock(p){
 return chooseFarmDock(p,r=>{
  if(!farm.check(r).ok)return false;
  const d={centerX:r.x+.5,centerZ:r.z+.5,width:r.width,depth:r.depth};
  for(let z=p.z-1;z<p.z+p.depth+1;z+=.5)for(let x=p.x-1;x<p.x+p.width+1;x+=.5)
   if(unloadAvailability({...p,tank:1,stock:0},{x,z,speed:0},d).ok&&
    [0,Math.PI/2,Math.PI,-Math.PI/2].some(yaw=>combineFieldSpace(p,x,z,yaw)))return true;
  return false;
 });
}
function placeCampaignCombine(p,saved){
 const clear=(q)=>q&&[q.x,q.z,q.yaw].every(Number.isFinite)&&combineFieldSpace(p,q.x,q.z,q.yaw);
 const dock=p?chooseCampaignDock(p):null;
 const chosen=clear(saved)?saved:p?fieldVehiclePose(p,true):null;
 if(!chosen||!findVehicleExit('combine',chosen,canWalk))return false;
 const visual=createAgroCombine(scene,dock);
 lastManualCombine={id:p?.id??0,x:chosen.x,z:chosen.z,yaw:chosen.yaw};
 parkedManual={visual,dock};
 visual.render({...gradeTractor(lastManualCombine,'combine'),down:false,load:p?p.tank/harvestTankCapacity(p):0});
 if(dock?.external)env.refreshAgriculture(dock);
 return true;
}
function startDrive(id,tool){
 if(fleetGuard(tool==='harvest'?'combine':'tractor'))return;
 if(isCampaign&&(tool!=='harvest'||id!==starterId||!campaign.state().combine||!parkedManual||vehicleDistance('combine',lastManualCombine,walk?.x,walk?.z)>1.1||!walk))return;
 const p=farm.get(id);if(!p)return;
 const combine=tool==='harvest';
 const old=lastManualCombine;
 const usePark=combine&&old?.id===id&&parkedManual&&combineFieldSpace(p,old.x,old.z,old.yaw);
 const pose=usePark?old:fieldVehiclePose(p,combine);
 if(!pose||isCampaign&&!usePark){const message=document.createElement('p');message.textContent='Não há entrada segura para esta máquina neste campo.';panelBody.prepend(message);return;}
 if(mode!=='map')leave();
 if(mode!=='map')return;
 pauseHelpers();
 const kept=usePark?parkedManual:null;
 if(kept)parkedManual=null;else if(combine)clearParkedCombine();
 setMark(false);closePanel();storeView();
 const dock=combine?(isCampaign&&kept?kept.dock:chooseFarmDock(p,r=>farm.check(r).ok)):null;
 const work=(...args)=>farm.work(id,tool,...args);
 if(kept)kept.visual.setDock(dock);
 const d=combine?createCombineDrive(pose,(x,z,yaw)=>{fellVehicleTrees('combine',drive?.d??pose,{x,z,yaw});return combineFieldSpace(p,x,z,yaw);},work,dock):createFieldTractorDrive(pose,(x,z,yaw)=>{fellVehicleTrees('drive',drive?.d??pose,{x,z,yaw});return fieldTractorSpace(p,x,z,yaw);},work);
 drive={id,tool,d,dock,visual:combine?(kept?.visual??createAgroCombine(scene,dock)):null,pulse:0,unloading:0,unloadTo:null,amount:0,dirty:false};
 const title={plow:SET7_NAMES.tractor+' · Arado',seed:SET7_NAMES.tractor+' · Semeadeira',harvest:SET7_NAMES.combine+' · '+cropName(p)}[tool];
 enter(combine?'combine':'drive',title);
 implement.setAttribute('aria-pressed','false');uiText(implement,combine?'Baixar plataforma':'Baixar implemento');
 if(dock?.external)env.refreshAgriculture(dock);
 visual.setDriving(id);
 tractor.root.visible=!combine;syncDrive(p,0);
 if(!combine)tractor.render(gradeTractor(tractorState()));
 beginTractorView();

}
function syncDrive(p,travel=0){
 const g=drive,c=farm.coverage(p),cap=harvestTankCapacity(p);
 if(g.visual)g.visual.render({...gradeTractor(g.d,'combine'),down:g.d.down,travel,dt:0,load:p.tank/cap,unloading:g.unloading>0,unloadTo:g.unloadTo});
 let status;
 if(g.tool==='plow')status='Arado: '+(p.area-c.raw)+'/'+p.area;
 else if(g.tool==='seed')status='Semeado: '+c.seeded+'/'+p.area;
 else status='Tanque: '+p.tank+'/'+cap+' · Estoque: '+p.stock+' un. · Cultura em pé: '+c.seeded;
 let canUnload=false;
 if(g.tool==='harvest'){
  const result=unloadAvailability(p,g.d,g.dock,g.unloading),tank='Tanque '+p.tank+'/'+cap;
  canUnload=result.ok;g.brief=tank+' · '+(result.reason==='empty'?g.d.down?farm.stage(p)==='ripe'?'avance pela cultura':'sem cultura madura':'baixe a plataforma':result.label);
  if(result.reason==='busy')status+=' · Descarregando '+g.amount;
  else if(result.reason==='far'){
   const dx=g.dock.centerX-g.d.x,dz=g.dock.centerZ-g.d.z,heading=driverRightAngle(g.d.yaw,Math.atan2(dx,dz));
   const arrows=['↑','↗','→','↘','↓','↙','←','↖'],index=(Math.round(heading/(Math.PI/4))+8)%8;
   const way='Doca '+arrows[index]+' '+Math.max(1,Math.ceil(result.gap))+' células';status+=' · '+way;
   g.brief=tank+(p.tank>=cap?' cheio':'')+' · '+(p.tank<cap&&c.seeded?g.d.down?'avance pela cultura':'baixe a plataforma':way);
  }else if(result.reason==='empty'&&!g.d.down)status+=' · Plataforma levantada';
  else if(result.reason==='empty'&&farm.stage(p)!=='ripe')status+=' · Sem cultura madura nesta faixa';
  else status+=' · '+result.label;
  unload.title=result.label;
  g.visual.setDockReady(result.ok);
  const cartReady=!!compactHaul?.trailer&&(!isCampaign||campaign.state().tractor);
  cartUnload.hidden=!cartReady;compactSwitch.hidden=isCampaign||!compactHaul?.pose;
  if(compactHaul?.pose)uiText(compactSwitch,'Voltar ao trator pequeno');
  if(cartReady){
   const t=trailerReceiveStatus(p,g.d,compactHaul.trailer,compactHaul.cargo,g.unloading,compactHaul.crop);
   cartUnload.disabled=!t.ok;cartUnload.title=t.reason;
   if(p.tank&&g.unloading===0&&Math.hypot(compactHaul.trailer.x-g.d.x,compactHaul.trailer.z-g.d.z)<5)
    status+=' · '+t.reason;
  }
 }else if(!g.d.down)status+=' · Implemento levantado';
 uiText(el('operationInfo'),status);
 unload.hidden=g.tool!=='harvest';unload.disabled=!canUnload;
}
function toggle(){
 if(aux){toggleAux();return;}
 if(!drive||drive.unloading>0)return;
 const down=drive.d.toggle(),noun=isCombine()?'plataforma':'implemento';implement.setAttribute('aria-pressed',String(down));uiText(implement,(down?'Levantar ':'Baixar ')+noun);syncDrive(farm.get(drive.id));
}
function emptyTank(){
 if(!drive||drive.tool!=='harvest'||!unloadAvailability(farm.get(drive.id),drive.d,drive.dock,drive.unloading).ok)return;
 const r=farm.unload(drive.id);if(!r.ok)return;
 drive.unloading=.85;drive.unloadTo=null;drive.amount=r.quantity;keys.clear();drivingTouch.reset();refresh();save();syncDrive(r.plot);
}
function moveDrive(dt,all=[]){
 const g=drive;g.unloading=Math.max(0,g.unloading-dt);if(!g.unloading)g.unloadTo=null;
 const combine=isCombine(),active=new Set(g.unloading?[]:all);
 const {throttle,turn}=vehicleAxes(active,g.unloading?null:drivingTouch.state);
 const m=g.d.update(dt,throttle,turn);
 if(m.changed)g.dirty=true;
 g.pulse-=dt;
 if(g.pulse<=0){if(g.dirty){refresh();g.dirty=false;}g.pulse=.10;syncDrive(farm.get(g.id));}
 if(combine){
  const p=farm.get(g.id),cap=harvestTankCapacity(p);
  g.visual.render({...gradeTractor(g.d,'combine'),down:g.d.down,travel:m.travel,dt,
   working:g.d.down&&g.d.speed>0&&p.tank<cap&&g.unloading===0,load:p.tank/cap,unloading:g.unloading>0,unloadTo:g.unloadTo});
  applyTractorCamera(dt);
 }else{
  tractor.render({...gradeTractor(tractorState()),travel:m.travel,dt});applyTractorCamera(dt);
 }
}
function clearHelperCombine(){
 if(!helperCombine)return;
 helperCombine.dispose();helperCombine=null;
 const old=helperDock;helperDock=null;if(old?.external)env.refreshAgriculture(old);
}
function stepHelpers(dt){
 const result=helpers.frame(dt),views=result.views??(result.view?[result.view]:[]);
 helperDirty||=result.changed;
 let shownCombine=false;
 for(const v of views){
  if(v.machine==='combine'&&v.motion){
   if(parkedManual)clearParkedCombine();
   shownCombine=true;
   if(!helperCombine)helperCombine=createAgroCombine(scene);
   if(helperDock!==v.dock){
    const old=helperDock;helperDock=v.dock;helperCombine.setDock(helperDock);
    if(old?.external)env.refreshAgriculture(old);
    if(helperDock?.external)env.refreshAgriculture(helperDock);
   }
   const p=farm.get(v.id);
   helperCombine.render({...gradeTractor(v.motion,'combine'),dt,working:v.kind==='harvest'&&v.motion.down&&v.motion.speed>0,load:p.tank/harvestTankCapacity(p),unloading:v.unloading});
   helperCombine.setDockReady(v.unloading);
  }else if(v.machine==='tractor'&&v.motion){
   if(largeRack.attached&&!!v.motion.down!==largeRack.lowered){
    if(v.motion.down)largeRack.toggle({...v.motion,speed:0});else largeRack.raise();
   }
   tractor.render({...gradeTractor(v.motion),dt});largeTools.render(largeRack,v.motion,dt,v.motion.travel);
  }
 }
 if(!shownCombine&&helperCombine&&combinePark){
  const p=farm.get(combinePark.id);
  helperCombine.render({...gradeTractor(combinePark,'combine'),dt,load:p?p.tank/harvestTankCapacity(p):0});helperCombine.setDockReady(false);
 }
 if(!views.length){if(result.views&&!helpers.itineraryRunning&&mode==='map')announce('Roteiro concluído. Os grãos ficaram nas docas dos campos.');return;}
 if(mode==='map'&&!marking&&!panel.open){
  if(result.views){
   const jobs=['tractor','combine'].map((key,i)=>{const st=helpers.itineraryStatus(key);return (i?'Colheitadeira':'Trator')+': '+(st?.id?'campo '+st.id+' · ':'')+(HELPER_LABELS[st?.kind]??'');});
   uiText(hint,jobs.join(' | '));
  }else{
   const v=views[0],p=farm.get(v.id),left=farm.secondsLeft(p),plan=helpers.get(p.id);
   uiText(hint,'Campo '+p.id+' · '+HELPER_LABELS[v.kind]+(v.kind==='grow'?' · '+left+' s':'')+' · Ciclos: '+plan.cycles);
  }
 }
}
const keyDir={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
function resetFlightTouch(){flightKeys.clear();flightDirection.reset();flightAltitude.reset();}
function flightFace(){
 planeControls.classList.toggle('plane-swapped',planeInvert);
 planeSwap.setAttribute('aria-pressed',String(planeInvert));
}
const planeFloor=(x,z)=>isSandbox?earth.height(x,z):0;
function validSavedRunway(r){
 return r&&['x','z'].includes(r.axis)&&[r.x,r.z,r.width,r.depth].every(Number.isSafeInteger)&&r.x>=2&&r.z>=2&&r.x+r.width<world.W-1&&r.z+r.depth<world.H-1&&
  [19,21,25].includes(r.axis==='x'?r.width:r.depth)&&(r.axis==='x'?r.depth:r.width)===5;
}
function runwayHasCrops(){for(let z=airstrip.z;z<airstrip.z+airstrip.depth;z++)for(let x=airstrip.x;x<airstrip.x+airstrip.width;x++)if(farm.contains(world.idx(x,z)))return true;return false;}
function clearPlaneGround(x,z){
 if(!canPlaneCrossGround(world,x,z))return false;
 if(!isSandbox)return true;
 const h=planeFloor(x,z);
 return [[0,0],[-.7,0],[.7,0],[0,-.7],[0,.7]].every(([u,v])=>Math.abs(planeFloor(x+u,z+v)-h)<.25&&
  !sandboxTrees?.blocks(x+u,z+v,.18,env.treePresent)&&!demolition?.blocks(x+u,z+v,.18)&&!(riverTrial?.depth(x+u,z+v)>.09));
}
// Recovery never alters the terrain or restores a demolished runway.
function recoveryRunway(){
 if(!isSandbox||!runwayRemoved)return airstrip;
 const a={x:airstrip.x+2,z:airstrip.z+2};
 for(let d=0;d<45;d++)for(let dz=-d;dz<=d;dz++)for(let dx=-d;dx<=d;dx++){
  if(Math.max(Math.abs(dx),Math.abs(dz))!==d)continue;
  const x=a.x+dx,z=a.z+dz;
  if(x<5||z<5||x>world.W-6||z>world.H-6||!clearPlaneGround(x,z))continue;
  if(fleetTargets().some(t=>t.id!=='plane'&&t.contains(x,z)))continue;
  return {x:x-2,z:z-2,width:5,depth:5,axis:airstrip.axis};
 }
 return null;
}
function planeMessage(text){planeNotice=2.6;uiText(el('operationInfo'),text);}
function startPlane(){
 if(fleetGuard('plane'))return;
 if(isCampaign&&!campOwned('plane'))return;
 if(isCampaign&&planeState?.ground&&!campNearVehicle('plane')){campLocateVehicle('plane');return;}
 if(mode!=='map'){leave();if(mode!=='map')return;}
 if(!planeMesh){announce('Não encontrei espaço livre para uma pista nesta partida.');return;}
 setMark(false);closePanel();storeView();
 planeView={first:false,yaw:0,pitch:0};planeChanged=0;planeCells=0;planeFertTime=0;planeSprayLast=null;planeSpraying=false;
 resetFlightTouch();enter('plane',SET7_NAMES.plane);
 uiText(el('exit'),'Sair do avião');uiText(planeCamera,'Câmera: 3ª pessoa');planeCamera.setAttribute('aria-pressed','false');
 planeSpray.setAttribute('aria-pressed','false');uiText(planeSpray,'Soltar adubo');
 flightFace();applyPlaneCamera(.04,true);
 planeMessage(canRecoverPlane(planeState,airstrip)?'Fora da pista? Toque em Voltar à pista para recuperar o avião.':planeState.ground?'Toque em Decolar. Depois use um analógico para virar e o outro para subir ou descer.':'Direção de um lado, altura do outro. Voe baixo sobre uma plantação para adubar.');
}
function applyPlaneCamera(dt,instant=false){
 if(!planeView||!planeState)return;
 const s=planeState,first=planeView.first,portrait=camera.aspect<.93;
 const fov=first?(portrait?76:66):(portrait?59:53);
 if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
 planeMesh.interior(first);
 const yaw=s.yaw+planeView.yaw;
 if(first){
  planeMesh.eye(planeEye);camera.position.copy(planeEye);
  const pitch=s.pitch+planeView.pitch-.045;
  planeAim.copy(planeEye).add(planeOffset.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)));
  camera.up.set(0,1,0).applyQuaternion(planeMesh.root.quaternion);camera.lookAt(planeAim);
 }else{
  const arm=portrait?9.0:6.6;
  planeEye.set(s.x-Math.sin(yaw)*arm,s.y+(portrait?3.12:2.6)+planeView.pitch*2.8,s.z-Math.cos(yaw)*arm);
  camera.position.lerp(planeEye,instant?1:Math.min(1,dt*7));
  planeAim.set(s.x+Math.sin(s.yaw)*1.8,s.y+.72,s.z+Math.cos(s.yaw)*1.8);
  camera.up.set(0,1,0);camera.lookAt(planeAim);
 }
}
function togglePlaneView(){
 if(!planeView)return;
 planeView.first=!planeView.first;planeView.pitch=0;planeView.yaw=0;
 uiText(planeCamera,planeView.first?'Câmera: 1ª pessoa':'Câmera: 3ª pessoa');
 planeCamera.setAttribute('aria-pressed',String(planeView.first));applyPlaneCamera(.04,true);
}
function onPlaneRecovery(){
 resetFlightTouch();planeSpraying=false;planeFertTime=0;planeSprayLast=null;lookDrag=null;
 planeSpray.setAttribute('aria-pressed','false');uiText(planeSpray,'Soltar adubo');
 if(planeView){planeView.yaw=0;planeView.pitch=0;}
 planeMesh.render(planeState,0,false,planeFloor(planeState.x,planeState.z));applyPlaneCamera(.04,true);
 planeMessage(runwayRemoved?'Avião recuperado em solo firme. Decole manualmente.':'Avião de volta à pista. Toque em Decolar para voar de novo.');
 save();
}
function assistPlane(){
 const s=planeState;if(!planeView||!s)return;
 if(isSandbox&&runwayRemoved){
  if(s.recovery>0||s.ground&&!clearPlaneGround(s.x,s.z)){const r=recoveryRunway();if(r){s.recovery=1;recoverPlane(s,r,planeFloor);onPlaneRecovery();}else planeMessage('Não há espaço firme para recuperar o avião.');return;}
  if(s.assist)s.assist=null;
  planeMessage('Pista removida. Acelere e suba pelo analógico em solo firme; pouso manual.');return;
 }
 if(recoverPlane(s,airstrip,planeFloor)){onPlaneRecovery();return;}
 if(s.assist){s.assist=null;planeMessage('Agora você está no comando.');return;}
 if(s.ground){
  if(requestPlaneTakeoff(s,airstrip))planeMessage('Decolando pela pista…');
  else planeMessage('Volte à pista para usar a decolagem assistida.');
 }else if(requestPlaneLanding(s,airstrip,planeFloor)){
  planeSpraying=false;planeSpray.setAttribute('aria-pressed','false');uiText(planeSpray,'Soltar adubo');
  planeMessage('Pousando na pista…');
 }else planeMessage('Para o pouso assistido, voe baixo e aponte para o começo da pista.');
}
function togglePlaneSpray(){
 if(!planeView||!planeState||planeState.ground)return;
 planeSpraying=!planeSpraying;planeSpray.setAttribute('aria-pressed',String(planeSpraying));uiText(planeSpray,planeSpraying?'Parar adubo':'Soltar adubo');
 if(planeSpraying&&!canApplyFertilizer(planeState,planeFloor))planeMessage('Adubo armado. Voe baixo e com as asas niveladas.');
}
function updatePlane(dt){
 const s=planeState,keys=(...codes)=>Number(codes.some(c=>flightKeys.has(c)));
 const turn=flightDirection.state.x+keys('KeyD','ArrowRight')-keys('KeyA','ArrowLeft');
 const power=flightDirection.state.forward+keys('KeyE','ShiftLeft','ShiftRight')-keys('KeyQ','ControlLeft','ControlRight');
 const lift=flightAltitude.state.forward+keys('KeyW','ArrowUp')-keys('KeyS','ArrowDown');
 const prev={x:s.x,z:s.z};
 let r=airstrip;
 if(isSandbox&&runwayRemoved){s.assist=null;if(s.recovery>0){r=recoveryRunway();if(!r){s.recovery=0;planeMessage('Solo irregular. Procure um ponto firme para recuperar.');return;}}}
 const event=stepAgroPlane(s,dt,{turn,power,lift},world,r,clearPlaneGround,planeFloor);
 if(event==='crashed'){
  resetFlightTouch();planeMessage('O avião caiu. Voltando à pista…');save();
 }else if(event==='recovered')onPlaneRecovery();
 if(s.ground&&planeSpraying){planeSpraying=false;planeSpray.setAttribute('aria-pressed','false');uiText(planeSpray,'Soltar adubo');}
 const treated=planeSpraying&&canApplyFertilizer(s,planeFloor);
 if(treated){
  planeSprayLast??=prev;planeFertTime-=dt;
  if(planeFertTime<=0){
   planeFertTime=.10;
   const n=farm.fertilize(sprayCells(planeSprayLast,s));planeChanged+=n;planeCells+=n;
   planeSprayLast={x:s.x,z:s.z};
  }
 }else{planeFertTime=0;planeSprayLast=null;}
 planeMesh.render(s,dt,treated,planeFloor(s.x,s.z));applyPlaneCamera(dt);
 const recovery=isSandbox&&runwayRemoved?s.recovery>0||s.ground&&!clearPlaneGround(s.x,s.z):canRecoverPlane(s,airstrip);
 uiText(planeAssist,recovery?'Recuperar avião':isSandbox&&runwayRemoved?'Pista removida':s.assist?'Assumir controle':s.ground?'Decolar':'Pouso assistido');
 planeAssist.classList.toggle('plane-recover',recovery);
 planeSpray.disabled=s.ground||s.assist?.kind==='landing';
 planeNotice-=dt;
 if(planeNotice<=0){
  const cx=airstrip.x+(airstrip.width-1)/2,cz=airstrip.z+(airstrip.depth-1)/2;
  const d=Math.hypot(cx-s.x,cz-s.z),rel=Math.atan2(Math.sin(Math.atan2(cx-s.x,cz-s.z)-s.yaw),Math.cos(Math.atan2(cx-s.x,cz-s.z)-s.yaw));
  const way=['↑','↖','←','↙','↓','↘','→','↗'][(Math.round(rel/(Math.PI/4))+8)%8];
  const msg=recovery?'Fora da pista · Toque em Voltar à pista':s.ground?'Na pista':'Altura '+s.y.toFixed(1).replace('.',',')+' · Pista '+way+' '+Math.round(d);
  uiText(el('operationInfo'),msg+' · Potência '+Math.round(s.power*100)+'%'+(planeSpraying?(treated?' · Adubando ('+planeCells+' células)':' · Baixe e nivele as asas'):''));
 }
}
function trialPointAt(x,z,range){
 const mill=millTrial?.state().mill;
 if(mill&&Math.hypot(x-mill.x,z-mill.z)<=range)return {...mill,kind:'mill'};
 return trialStops.find(p=>Math.hypot(x-p.x,z-p.z)<=range);
}
function locateTrial(kind){
 const point=trialStops.find(p=>p.kind===kind);
 if(!point)return;
 if(mode!=='map')leave();
 closePanel();setMark(false);viewAt(point.x,point.z,11);trialFocus=point;
 announce(point.title+': toque na marca no chão ou em Abrir balcão.',['Abrir balcão',()=>showTrial(kind)]);return true;
}
function nearTrialFocus(){
 return !!trialFocus&&mode==='map'&&!marking&&Math.hypot(orbit.target.x-trialFocus.x,orbit.target.z-trialFocus.z)<2.4;
}
function openTrialCounter(kind){
 if(locateTrial(kind))showTrial(kind);
}
function inventoryRows(values){
 const list=document.createElement('dl');list.className='trial-inventory';
 for(const [name,count] of values){
  const row=document.createElement('div'),key=document.createElement('dt'),value=document.createElement('dd');
  key.textContent=name;value.textContent=String(count);row.append(key,value);list.append(row);
 }
 panelBody.append(list);
}
function trialBag(back=null){
 const s=millTrial.state(),bags=farm.baggedCrops();
 showPanel('Estoque');
 inventoryRows([
  ['Saldo de teste',trialMoney(s.cash)],['Minério de ferro bruto',s.ore],['Chapas de aço',s.plates],
  ['Trigo ensacado',bags.wheat??0],['Canola ensacada',bags.canola??0],['Milho ensacado',bags.corn??0],
  ['Farinha disponível',s.flour],['Fubá disponível',s.goods.cornmeal],['Óleo de canola',s.goods.oil],truckRow(),cartRow(),['Moenda',s.kit?'Na bolsa':s.mill?'No campo '+s.mill.id:s.orderAt!==null?'Encomendada':'Não comprada']
 ]);
 lines('Os grãos entram aqui depois de usar Ensacar grãos no campo.');
 const rows=document.createElement('div');rows.className='rows';panelBody.append(rows);
 rows.append(button('Como conseguir a primeira moenda',beginTrial));
 if(back)rows.append(button('Voltar ao balcão',()=>showTrial(back)));
}
function goTrialField(state){
 if(mode!=='map')leave();
 if(mode!=='map')return;
 closePanel();setMark(false);
 if(state.mill){viewAt(state.mill.x,state.mill.z,9);showTrial('mill');return;}
 goHome();const home=farm.get(starterId)??farm.list()[0];if(home)inspect(home.id);
}
function beginTrial(){
 const s=millTrial.state(),cfg=MILL_TRIAL;
 showPanel('Primeira moenda');
 inventoryRows([['Seu saldo',trialMoney(s.cash)],['Minério de ferro bruto',s.ore],['Chapas de aço',s.plates]]);
 if(s.kit||s.mill){
  trialCard('Próximo passo: seu campo',s.kit?'Leve a moenda e toque em Instalar moenda.':'Ensaque trigo no campo e faça farinha na moenda.',
   s.kit?'Levar moenda para o campo':'Usar minha moenda',()=>goTrialField(s),false,true);
 }else if(s.orderAt!==null){
  const ready=world.getClock()>=s.orderAt;
  trialCard('Próximo passo: a loja',ready?'Sua moenda está pronta para retirar.':'Sua encomenda está sendo feita.',
   'Ir à Loja agrícola',()=>openTrialCounter('shop'),!trialStops.some(p=>p.kind==='shop'),true);
 }else if(s.ore>=cfg.orePerOrder&&s.plates<cfg.platesPerOrder){
  trialCard('Troque o minério por chapas','Vá ao Posto de materiais e toque em Entregar 6 minérios. Você vai receber 3 chapas.',
   'Ir ao Posto de materiais',()=>openTrialCounter('ferrum'),!trialStops.some(p=>p.kind==='ferrum'),true);
  lines('Quer pular a entrega? A loja também vende a moenda pronta.');
 }else{
  trialCard('Próximo passo: a loja',s.plates>=cfg.platesPerOrder?'Suas chapas já estão no inventário. Use-as para encomendar ou compre a moenda pronta.':'Confira o que falta para comprar a moenda.',
   'Ir à Loja agrícola',()=>openTrialCounter('shop'),!trialStops.some(p=>p.kind==='shop'),true);
 }
 const rows=document.createElement('div');rows.className='rows';panelBody.append(rows);
 if(s.kit||s.mill||s.ore>=cfg.orePerOrder&&s.plates<cfg.platesPerOrder&&s.orderAt===null){
  const shop=button('Ir à Loja agrícola',()=>openTrialCounter('shop'));shop.disabled=!trialStops.some(p=>p.kind==='shop');rows.append(shop);
 }
 rows.append(button('Abrir inventário',()=>trialBag()));
}
function trialReply(kind,out){
 if(out.ok){millRunning=millTrial.state().grindAt!==null;save();}
 showTrial(kind,out.reason);
}
function trialCard(title,summary,label,action,disabled=false,primary=false){
 const box=document.createElement('section'),h=document.createElement('strong'),text=document.createElement('p'),b=button(label,action);
 box.className='trial-card';h.textContent=title;text.textContent=summary;b.disabled=disabled;if(primary)b.className='helper-primary';
 box.append(h,text,b);panelBody.append(box);return box;
}
function trialClock(due){
 const line=document.createElement('p');line.className='trial-clock';line.dataset.due=String(due);line.setAttribute('role','status');panelBody.append(line);
}
function syncTrialDialog(){
 const line=panelBody.querySelector('.trial-clock');
 if(!line)return;
 const remaining=Math.ceil(Math.max(0,Number(line.dataset.due)-world.getClock())*.4);
 if(remaining===0){showTrial(panel.dataset.trial);return;}
 uiText(line,'Faltam '+remaining+' s de jogo.');
}
function flourProgress(){return flourContract.delivered+' de '+FLOUR_GOAL+' sacas entregues';}
function syncOrderButton(){const title=el('orderTitle');if(isCampaign){uiText(title,'Meu objetivo');return;}uiText(title,flourContract.active?'Pedido '+flourContract.delivered+'/'+FLOUR_GOAL:shopOrders?.active?'Pedido '+shopOrders.active.delivered+'/'+shopOrders.active.quantity:flourContract.accepted?'Pedidos da loja':'Primeiro pedido');}
// Pedidos recorrentes, iguais nos dois modos; na Carreira, aceitos no balcão.
const goodPrice=k=>isCampaign?Object.values(CAMP_CHAINS).find(r=>r.item===k).price:{flour:MILL_TRIAL.flourPrice,cornmeal:MILL_TRIAL.cornmealPrice,oil:MILL_TRIAL.oilPrice}[k];
const orderPlace=isCampaign?'Mercado Agrícola':'Loja agrícola';
const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const orderLine=()=>{const o=shopOrders.active;return TRUCK_GOODS[o.item]+' '+o.delivered+'/'+o.quantity+' · '+clockText(shopOrders.secondsLeft);};
const ordersOpen=()=>isCampaign?campaign.state().tractor&&campOwned('truck'):flourContract.accepted&&!flourContract.active;
function showShopOrders(note=''){
 showPanel('Pedidos · '+orderPlace);panel.dataset.shopOrders='1';
 if(note)lines(note);
 const o=shopOrders.active;
 if(o){
  trialCard('Entregar '+o.quantity+' de '+TRUCK_GOODS[o.item],'Entregue: '+o.delivered+'/'+o.quantity+' · Bônus '+trialMoney(o.bonus)+' ao completar.','Abrir caminhão',startHaul,isCampaign&&!campNearVehicle('truck'),true);
  const time=document.createElement('p');time.className='order-clock';time.setAttribute('role','status');panelBody.append(time);
  lines('Leve com o caminhão, em quantas viagens quiser. A rota automática também conta. Cada carga é paga na entrega.');
  const row=document.createElement('div');row.className='rows';row.append(button('Desistir do pedido',()=>{if(saveLocked)return;shopOrders.cancel();syncOrderButton();save();showShopOrders('Pedido cancelado, sem custo.');}),button('Voltar',closePanel));panelBody.append(row);
  syncShopOrders();return;
 }
 if(!ordersOpen()){
  lines(isCampaign?'Os pedidos são entregues de caminhão. Compre o caminhão na concessionária para aceitar.':'Conclua o primeiro pedido de farinha para receber novos pedidos.');
  panelBody.append(button('Voltar',closePanel));return;
 }
 const here=!isCampaign||campNear(campSites.market);
 lines('Escolha um por vez. Você recebe o preço normal da carga e o bônus se completar no prazo. Perder o prazo não tem multa.');
 if(!here)lines('Vá ao Mercado Agrícola para aceitar.');
 for(const q of shopOrders.offers())trialCard(q.quantity+' de '+TRUCK_GOODS[q.item],
  'Carga '+trialMoney(q.quantity*goodPrice(q.item))+' + bônus '+trialMoney(q.bonus)+' · Prazo '+clockText(q.ticks*.4)+' de jogo.','Aceitar pedido',()=>{
   if(saveLocked||!ordersOpen()||isCampaign&&!campNear(campSites.market)||!shopOrders.accept(q.item))return;
   syncOrderButton();save();showShopOrders('Pedido aceito.');
  },!here);
 lines('Pedidos concluídos: '+shopOrders.completed+'.');panelBody.append(button('Voltar',closePanel));
}
function syncShopOrders(){
 const line=panelBody.querySelector('.order-clock');
 if(line&&shopOrders.active)uiText(line,'Tempo restante: '+clockText(shopOrders.secondsLeft)+' de jogo.');
}
function tickShopOrders(){
 const late=shopOrders?.tick();
 if(late){
  const text='O prazo do pedido de '+TRUCK_GOODS[late.item]+' acabou ('+late.delivered+'/'+late.quantity+'). Há novos pedidos.';
  save();if(panel.open&&panel.dataset.shopOrders)showShopOrders(text);else if(isTruck())sayTruck(text);else announce(text);
 }else if(panel.open&&panel.dataset.shopOrders)syncShopOrders();
}
// Depois de cada entrega: soma no pedido e paga o bônus quando ele se completa.
function recordShopOrder(k,amount){
 const o=shopOrders?.record(k,amount);if(!o)return;
 const paid=o.done?(isCampaign?campaign:millTrial).receiveBonus(o.bonus):0;
 orderNote=o.done?' Pedido completo! Bônus de '+trialMoney(paid)+'.':' Pedido: '+o.delivered+'/'+o.quantity+'.';syncOrderButton();
}

function orderField(){
 const fields=farm.list(),home=farm.get(starterId)??fields[0];
 const p=fields.find(p=>(p.stockCrops.wheat??0)>0)
  ??fields.find(p=>p.crop==='wheat'&&(p.tank||farm.stage(p)==='ripe'))
  ??fields.find(p=>p.crop==='wheat'&&p.plantedAt!==null)
  ??fields.find(p=>p.crop==='wheat'&&farm.stage(p)==='planting')
  ??fields.find(p=>p.crop==='wheat'&&farm.stage(p)==='prepared')
  ??fields.find(p=>p.crop==='wheat')??home;
 return p;
}
function openOrderField(p=orderField()){
 if(p){setMark(false);viewAt(p.x+(p.width-1)/2,p.z+(p.depth-1)/2,11);inspect(p.id);}
}
function showFlourOrder(){
 showPanel('Primeiro pedido · Farinha');
 panel.dataset.flourOrder='start';
 syncFlourOrder();
}
function syncFlourOrder(){
 const s=millTrial.state(),remaining=FLOUR_GOAL-flourContract.delivered;
 let field,step=!flourContract.accepted?'offer':!remaining?'done':flourNextStep(remaining,{
  ...s,flour:s.flour+depotFlour(),clock:world.getClock(),cargo:haul.item==='flour'?haul.cargo:0,wheat:farm.baggedCrops().wheat??0,cart:compactHaul.crop==='wheat'?compactHaul.cargo:0
 });
 if(step==='field'&&(field=orderField())){
  const phase=farm.stage(field);
  step=(field.stockCrops.wheat??0)>0?'bag':field.crop!=='wheat'?'chooseWheat':field.tank||phase==='ripe'?'harvest':
   field.plantedAt!==null?'grow':phase==='raw'?'plow':'seed';
 }
 const key=step+':'+(field?.id??'')+':'+flourContract.delivered;
 if(panel.dataset.flourOrder===key)return;
 panel.dataset.flourOrder=key;panelBody.replaceChildren();
 if(step==='offer'){
  trialCard('Loja Agrícola','Entregue 8 sacas de farinha com o caminhão. Você recebe R$ 80 ao descarregar as 8 sacas (R$ 10 por saca).','Aceitar pedido',()=>{
   if(flourContract.accept()){if(haul.active)haul.pause();syncOrderButton();save();}
   syncFlourOrder();
  },!trialStops.some(p=>p.kind==='shop'),true);
  lines('A primeira entrega é manual. Depois, você pode gravar e repetir a rota.');
  return;
 }
 if(step==='done'){
  trialCard('Pedido concluído · 8/8','Para repetir a viagem automaticamente, use Salvar e repetir rota no caminhão. Se o botão não aparecer, faça uma viagem completa da moenda à loja.','Abrir caminhão',startHaul,false,true);
  return;
 }
 lines(flourProgress()+'.');
 const toMill=()=>goTrialField(s),toShop=()=>openTrialCounter('shop');
 const steps={
  buy:['Consiga uma moenda','Compre pronta na Loja Agrícola ou economize trocando minério por chapas no Posto de materiais.','Ver como conseguir',beginTrial],
  order:['Aguarde a encomenda','A Loja Agrícola está fabricando sua moenda.','Ver encomenda',toShop],
  pickup:['Retire a moenda','Sua encomenda está pronta na Loja Agrícola.','Ir à loja',toShop],
  install:['Instale a moenda','Escolha um campo e toque em Instalar moenda neste campo.','Abrir meu campo',openOrderField],
  plow:['Are o campo','Escolha Trator · Arar, busque o arado no pátio se necessário e baixe o implemento no campo. Avance pelas faixas.','Abrir campo',()=>openOrderField(field)],
  seed:['Semeie trigo','Escolha Trator · Semear, troque o arado pela semeadeira no pátio e percorra o campo com ela abaixada.','Abrir campo',()=>openOrderField(field)],
  grow:['Espere o trigo amadurecer','O campo avisa quando estiver pronto para colher.','Ver meu campo',()=>openOrderField(field)],
  harvest:['Colha e descarregue o trigo','Use a colheitadeira. Descarregue na doca do campo ou transfira para a carretinha do trator pequeno.','Abrir campo',()=>openOrderField(field)],
  bag:['Ensaque o trigo','Na tela do campo, toque em Ensacar grãos para que a moenda possa usar o trigo.','Abrir campo',()=>openOrderField(field)],
  chooseWheat:['Escolha um campo para trigo','Em Ajudantes, escolha trigo num campo sem cultura em andamento. Você também pode demarcar outro campo.','Abrir campo',()=>openOrderField(field)],
  field:['Demarque um campo','Escolha um terreno livre para começar a plantar trigo.','Demarcar',()=>{closePanel();setMark(true);}],
  cart:['Despeje o trigo na moenda','Leve a carretinha até a moenda. Pare o trator e toque em Despejar na moenda.','Entrar no trator pequeno',()=>startCompact(s.mill.id)],
  grind:['Faça farinha','Toque em Moer 8 de trigo. Cada lote produz 8 sacas de farinha.','Abrir moenda',toMill],
  grinding:['Espere a moenda terminar','As sacas ficam na moenda, prontas para carregar no caminhão.','Ver moenda',toMill],
  load:haul.cargo&&haul.item!=='flour'?['Entregue a carga atual','O caminhão está com '+TRUCK_GOODS[haul.item]+'. Entregue na loja antes de carregar a farinha.','Entrar no caminhão',startHaul]:['Carregue a farinha','Pare junto à moenda ou ao depósito e toque em Carregar farinha.','Entrar no caminhão',startHaul],
  deliver:['Dirija até a Loja Agrícola','Siga o destino Loja no minimapa. Pare junto ao balcão e toque em Entregar farinha.','Entrar no caminhão',startHaul]
 };
 const [title,detail,label,action]=steps[step];
 trialCard(title,detail,label,action,false,true);
}
function showTrial(kind,message=''){

 if(millTrial.update()){millRunning=false;save();}
 const state=millTrial.state(),cfg=MILL_TRIAL,wheat=farm.baggedCrops().wheat??0;
 if(kind==='mill'&&!state.mill)return;
 showPanel(kind==='ferrum'?'Posto de materiais · Entrega de minério':kind==='shop'?'Loja agrícola · Teste':'Moenda · Campo '+state.mill.id);
 panel.dataset.trial=kind;
 if(message){const m=document.createElement('p');m.className='trial-reply';m.setAttribute('role','status');m.textContent=message;panelBody.append(m);}
 lines('Saldo de teste: '+trialMoney(state.cash)+' · Ferro bruto: '+state.ore+' · Chapas: '+state.plates);
 if(kind==='ferrum'){
  lines('Entregue o minério neste balcão. Você recebe as chapas na hora, sem precisar instalar máquinas.');
  trialCard('Trocar ferro por chapas','6 minérios de ferro bruto → 3 chapas de aço','Entregar 6 minérios',()=>trialReply(kind,millTrial.deliver()),state.ore<cfg.orePerOrder,true);
  panelBody.append(button('Ir à Loja agrícola',()=>openTrialCounter('shop')));
 }else if(kind==='shop'){
  if(raptorYard)trialCard('Pátio de veículos','Conheça a SET7 Raptor, mesmo sem desbloquear.','Ver SET7 Raptor',openRaptorYard);
  trialCard('Primeiro pedido de farinha',flourContract.accepted?flourProgress():'Entregue 8 sacas de farinha com o caminhão.',flourContract.accepted?'Ver pedido':'Ver oferta',showFlourOrder,false,true);
  if(ordersOpen())trialCard('Pedidos da loja',shopOrders.active?orderLine():'Entregas com prazo e bônus.',shopOrders.active?'Ver pedido':'Ver pedidos',()=>showShopOrders(),false,true);
  lines('Balcão provisório na madeireira. Os preços e a carga inicial são só para testar.');
  if(state.kit||state.mill){
   lines(state.kit?'Você tem uma moenda. Leve para o campo e toque em Instalar moenda.':'Sua moenda já está instalada no campo '+state.mill.id+'.');
   panelBody.append(button(state.kit?'Levar para meu campo':'Usar minha moenda',()=>goTrialField(state)));
  }else if(state.orderAt!==null){
   const ready=state.orderAt<=world.getClock();
   trialCard('Moenda encomendada',ready?'Está pronta para retirar.':'A loja está fazendo sua moenda.','Retirar moenda',()=>trialReply(kind,millTrial.pickup()),!ready,true);
   if(!ready)trialClock(state.orderAt);
  }else{
   trialCard('Comprar pronta',trialMoney(cfg.retail)+' · Leve agora.','Comprar moenda pronta',()=>trialReply(kind,millTrial.order('retail')),state.cash<cfg.retail);
   trialCard('Encomendar com chapas',trialMoney(cfg.commission)+' + 3 chapas de aço · Retire depois.','Encomendar moenda',()=>trialReply(kind,millTrial.order('commission')),state.cash<cfg.commission||state.plates<cfg.platesPerOrder,true);
   if(state.plates<cfg.platesPerOrder)panelBody.append(button('Ir ao Posto de materiais buscar chapas',()=>openTrialCounter('ferrum')));
  }
  lines('Venda aqui, sem expedição. Trigo ensacado: '+wheat+' · Farinha: '+state.flour);
  const sales=document.createElement('div');sales.className='rows';
  const raw=button('Vender 8 de trigo · R$ 48',()=>trialReply(kind,millTrial.sell('wheat')));
  raw.disabled=wheat<cfg.wheatPerBatch;
  const truck=button('Entregar com o caminhão',startHaul);truck.disabled=!truckPickup()&&!haul?.pose;truck.className='helper-primary';
  lines('No caminhão, por unidade: farinha R$ '+MILL_TRIAL.flourPrice+', fubá R$ '+MILL_TRIAL.cornmealPrice+', óleo R$ '+MILL_TRIAL.oilPrice+'. A venda de trigo continua aqui.');
  sales.append(raw,truck);panelBody.append(sales);
 }else{
  lines('Trigo ensacado: '+wheat+' · Farinha pronta: '+state.flour);
  if(wheat<cfg.wheatPerBatch)lines('Use Ensacar grãos no painel do seu campo para trazer trigo da doca.');
  trialCard('Moer farinha','8 trigo → 8 farinha','Moer 8 de trigo',()=>trialReply(kind,millTrial.startGrind()),wheat<cfg.wheatPerBatch||state.grindAt!==null,true);
  if(state.grindAt!==null)trialClock(state.grindAt);
  const transport=button('Levar farinha no caminhão',startHaul);transport.className='helper-primary';panelBody.append(transport);
  panelBody.append(button('Voltar ao campo',()=>inspect(state.mill.id)),button('Ir à Loja agrícola',()=>openTrialCounter('shop')));
 }
 panelBody.append(button('Ver inventário',()=>trialBag(kind)));
 syncTrialDialog();
}
function displayMill(point){
 if(millView){demolition?.unregister(millDemolitionId);millView.dispose();}
 const i=world.idx(point.x,point.z);world.agroSolids.add(i);
 millView=addTrialMill(scene,point);
 env.refreshAgriculture({x:point.x-1,z:point.z-1,width:3,depth:3});
 if(demolition){millDemolitionId=demolition.nextId("moenda:"+point.x+":"+point.z);demolition.register({id:millDemolitionId,nodes:[millView.root],onDestroy(){world.agroSolids.delete(i);millTrial.returnKit();millRunning=false;}});}
}
function releaseMillForField(id){
 const point=millTrial.state().mill;
 if(point?.id!==id)return;
 world.agroSolids.delete(world.idx(point.x,point.z));
 demolition?.unregister(millDemolitionId);millView?.dispose();millView=null;millTrial.returnKit();
}
function installMill(id){
 const p=farm.get(id);
 if(!p)return;
 const free=q=>farm.check({x:q.x,z:q.z,width:1,depth:1}).ok;
 const point=findMillSpot(p,free),out=millTrial.install(point,free);
 if(!out.ok){
  const error=document.createElement('p');error.className='trial-reply';error.setAttribute('role','status');
  error.textContent=out.reason;panelBody.prepend(error);return;
 }
 displayMill(point);save();showTrial('mill',out.reason);
}
function mountTruckDrive(){
 truckMud=null;
 const land=heavyDriveWorld('truck');
 truckDrive=createTractorDrive(haul.pose,(x,z,yaw)=>{fellVehicleTrees('truck',truckDrive?.pose??haul.pose,{x,z,yaw});return canHaulAt(land,x,z,yaw);},
  {forward:6.25,reverse:2.45,wheelbase:1.62,steeringLimit:.62,neutralBrake:17});
 haul.updatePose(truckDrive.pose);
}
function sayTruck(text){truckNotice=text;truckNoticeTime=2.8;uiText(el('operationInfo'),text);}
function startHaul(){
 if(fleetGuard('truck'))return;
 if(isCampaign&&(!campOwned('truck')||!campNearVehicle('truck')))return;
 if(!haul?.ensure()){
  const why=truckPickup()?'Não há espaço livre para o caminhão perto do ponto de carga.':'Instale uma moenda no campo ou monte um depósito para liberar o caminhão.';
  if(panel.open)lines(why);else announce(why);
  return;
 }
 if(mode!=='map'){leave();if(mode!=='map')return;}
 setMark(false);closePanel();storeView();
 truckMesh??=createAgroTruck(scene,{item:()=>haul?.item});
 if(!haul.active)mountTruckDrive();
 enter('truck',SET7_NAMES.truck);
 truckMap.hidden=false;truckLoad.hidden=false;truckDrop.hidden=false;truckRoute.hidden=false;
 truckMesh.render(gradeTractor(haul.pose,'truck'),0,haul.cargo);beginTractorView();truckPulse=0;truckNoticeTime=0;
 refreshTruckGuide();syncTruckCab();
}
const truckMill=()=>isCampaign?campSites?.mill:millTrial.state().mill;
const truckShop=()=>isCampaign?campSites?.market:trialStops.find(p=>p.kind==='shop');
const truckStock=k=>(isCampaign?campaign:millTrial).productStock(k);
function truckDepots(){
 const out=[];
 for(const [i,m] of logistics?.nodes??[])if(m.type==='depot'){
  const stock=k=>logistics.storageInfo(i)?.stock[k]??0;
  out.push({kind:'depot',id:i,cells:[world.coords(i),world.coords(logistics.outputCell(i,m))],stock,
   take:(n,k)=>stock(k)>=n&&logistics.withdraw(i,k,n,()=>true)===n});
 }
 return out;
}
const depotFlour=()=>truckDepots().reduce((n,d)=>n+d.stock('flour'),0);
// Para onde guiar o caminhão vazio: o ponto com produto mais perto (o do pedido,
// se houver); sem produto, a moenda.
function truckPickup(){
 const p=haul?.pose,mill=truckMill(),all=[...(mill?[{kind:'mill',cells:[mill],stock:truckStock}]:[]),...truckDepots()],wanted=shopOrders.active?.item;
 const kinds=flourContract.active?['flour']:wanted&&all.some(s=>s.stock(wanted)>0)?[wanted]:Object.keys(TRUCK_GOODS);
 const amount=s=>kinds.reduce((n,k)=>n+s.stock(k),0);
 const here=haul?.pickup;if(here&&amount(here)>0)return {kind:here.kind,...here.cells[0]};
 const far=s=>p?Math.hypot(s.cells[0].x-p.x,s.cells[0].z-p.z):0;
 const s=all.filter(s=>amount(s)>0).sort((a,b)=>far(a)-far(b))[0]??all[0];
 return s?{kind:s.kind,x:s.cells[0].x,z:s.cells[0].z}:null;
}
function refreshTruckGuide(){
 const m=truckPickup(),s=truckShop();
 truckGuidePoint=m;truckGuide=haulRoadGuide(world,m,s);
 renderTruckGuide();
}
function renderTruckGuide(){
 const c=truckMap.getContext('2d'),p=haul?.pose;if(!c||!p||!truckGuide.length)return;
 const a=truckGuide[0],b=truckGuide.at(-1);
 const xmin=Math.min(p.x,...truckGuide.map(v=>v.x)),zmin=Math.min(p.z,...truckGuide.map(v=>v.z));
 const xmax=Math.max(p.x,...truckGuide.map(v=>v.x)),zmax=Math.max(p.z,...truckGuide.map(v=>v.z));
 const scale=Math.min(122/Math.max(20,xmax-xmin),72/Math.max(13,zmax-zmin));
 const x=q=>72+(q.x-(xmin+xmax)*.5)*scale,z=q=>46+(q.z-(zmin+zmax)*.5)*scale;
 c.clearRect(0,0,144,106);
 c.strokeStyle='#d1bb74';c.lineWidth=2;c.beginPath();
 for(const [i,q] of truckGuide.entries()){if(i)c.lineTo(x(q),z(q));else c.moveTo(x(q),z(q));}c.stroke();
 const dot=(q,color)=>{c.fillStyle=color;c.beginPath();c.arc(x(q),z(q),3.7,0,Math.PI*2);c.fill();};
 dot(a,'#b2e082');dot(b,'#ffba65');
 c.save();c.translate(x(p),z(p));c.rotate(-p.yaw);c.fillStyle='#f7f8eb';c.beginPath();c.moveTo(0,6);c.lineTo(-4,-3);c.lineTo(4,-3);c.closePath();c.fill();c.restore();
 c.font='10px system-ui';c.fillStyle='#d7f1be';c.fillText(truckGuidePoint?.kind==='depot'?'● Depósito':'● Moenda',7,98);
 c.fillStyle='#ffcf91';c.fillText('● Loja',99,98);
 if(flourContract.active&&haul.cargo){c.strokeStyle='#ffcf91';c.lineWidth=1.5;c.beginPath();c.arc(x(b),z(b),6,0,Math.PI*2);c.stroke();}
}
function truckAction(kind){
 if(!isTruck()||haul.active)return;
 const wasActive=flourContract.active;
 const r=kind==='load'?haul.load():haul.unload();
 if(r.ok){save();truckMesh.render(gradeTractor(haul.pose,'truck'),0,haul.cargo);}
 const progress=r.ok&&kind==='drop'&&wasActive
  ?flourContract.active?' Pedido: '+flourProgress()+'.':' Primeiro pedido concluído!'
  :'';
 sayTruck(r.reason+progress+orderNote);if(orderNote)truckNoticeTime=6;orderNote='';syncTruckCab();
}
function switchTruckRoute(){
 if(!isTruck())return;
 if(haul.active){
  haul.pause();mountTruckDrive();sayTruck('Rota pausada. Você está dirigindo.');
 }else{
  const out=haul.enable();sayTruck(out.reason);
  if(out.ok)truckDrive=null;
 }
 save();syncTruckCab();
}
function syncTruckCab(){
 if(!isTruck()||!haul?.pose)return;
 const p=haul.pose,shop=truckShop(),pickup=truckPickup(),dest=haul.cargo?shop:pickup,here=haul.pickup,depot=here?.kind==='depot';
 if(!haul.cargo&&(pickup?.x!==truckGuidePoint?.x||pickup?.z!==truckGuidePoint?.z))refreshTruckGuide();
 const goods=TRUCK_GOODS[haul.offer],options=haul.options;
 uiText(truckLoad,'Carregar '+goods);uiText(truckDrop,'Entregar '+TRUCK_GOODS[haul.item]);
 truckItem.hidden=options.length<2;if(options.length>1)uiText(truckItem,'Trocar para '+TRUCK_GOODS[options[(options.indexOf(haul.offer)+1)%options.length]]);
 truckLoad.disabled=haul.active||!haul.canLoad;truckDrop.disabled=haul.active||!haul.canUnload;
 truckRoute.hidden=flourContract.active||!(haul.active||haul.pendingRoute||haul.savedRoute);
 uiText(truckRoute,haul.active?'Pausar rota':haul.pendingRoute?'Salvar e repetir rota':'Retomar rota');
 if(truckNoticeTime>0)return;
 const state=haul.active?haul.status:here&&(here.full?haul.cargo<HAUL_LIMIT&&!(haul.atShop&&haul.cargo):!haul.cargo)?(here.full?(depot?'Pare para carregar no depósito.':'Pare para carregar na moenda.'):depot?'O depósito ainda não tem produto.':'Não há produto pronto na moenda.'):
  haul.atShop?(haul.cargo?'Pare para entregar na loja.':'Você chegou à loja sem carga.'):
  dest?(haul.cargo?'Loja':pickup.kind==='depot'?'Depósito':'Moenda')+' a '+Math.round(Math.hypot(dest.x-p.x,dest.z-p.z))+' células.':'Instale uma moenda ou monte um depósito para carregar.';
 const current=!haul.active&&truckMud?.state?mudStatusText[truckMud.state]:
  flourContract.active&&haul.atShop&&haul.cargo?'Pare junto à loja e toque em Entregar '+TRUCK_GOODS[haul.item]+'.':state;
 uiText(el('operationInfo'),(haul.cargo||haul.active?({flour:'Farinha',cornmeal:'Fubá',oil:'Óleo'})[haul.item]:'Caçamba')+': '+haul.cargo+'/'+HAUL_LIMIT+' · '+current+(flourContract.active?' · Pedido: '+flourContract.delivered+'/'+FLOUR_GOAL:shopOrders.active?' · Pedido: '+orderLine():''));
}
function stepTruck(dt,dirs){
 if(!haul?.pose)return;
 let travel=0,spin=0;
 if(haul.active){
  const result=haul.step(dt);travel=result.travel;
  if(result.changed)save();
  if(orderNote){const text='Entrega da rota automática.'+orderNote;orderNote='';if(isTruck())sayTruck(text);else if(mode==='map')announce(text);}
  if(!haul.active){
   if(isTruck()){mountTruckDrive();sayTruck(haul.status);}
   else if(mode==='map'&&haul.status)announce(haul.status);
  }
 }else if(isTruck()&&truckDrive&&!panel.open){
  const {throttle,turn}=vehicleAxes(dirs,drivingTouch.state);
  truckMud=truckTraction.step(truckDrive.pose,dt,throttle,haul.cargo);
  if(truckMud.stop)truckDrive.pose.speed=0;
  travel=truckDrive.update(dt,truckMud.throttle,turn);spin=Math.sign(throttle)*truckMud.spin;
  haul.updatePose(truckDrive.pose);
 }
 truckMesh??=createAgroTruck(scene,{item:()=>haul?.item});truckMesh.render(gradeTractor(haul.pose,'truck'),travel,haul.cargo,spin,!!truckMud?.stop,dt);
 if(!isTruck())return;
 applyTractorCamera(dt);
 truckPulse-=dt;truckNoticeTime-=dt;
 if(truckPulse<=0){truckPulse=.12;syncTruckCab();renderTruckGuide();}
}
function clearParkedCombine(){
 if(!parkedManual)return;
 const old=parkedManual.dock;parkedManual.visual.dispose();parkedManual=null;lastManualCombine=null;
 if(old?.external)env.refreshAgriculture(old);
}
function smallMessage(text){compactNotice=2.3;uiText(el('operationInfo'),text);}
function smallNearest(x,z){
 let chosen=null,best=4;
 for(const p of farm.list()){
  const d=Math.hypot(Math.max(0,p.x-.5-x,x-(p.x+p.width-.5)),Math.max(0,p.z-.5-z,z-(p.z+p.depth-.5)));
  if(d<best){best=d;chosen=p;}
 }
 return chosen;
}
function newCompactDriver(){
 compactDrive=createTractorDrive(compactHaul.pose,(x,z,yaw)=>{
  fellVehicleTrees('compact',compactDrive?.pose??compactHaul.pose,{x,z,yaw});
  if(parkedManual&&lastManualCombine){
   if(Math.hypot(x-lastManualCombine.x,z-lastManualCombine.z)<1.23){compactDriveBlock='combine';return false;}
   if(compactHaul.attached){
    const t=trailerAfterMove({x,z,yaw},compactHaul.trailer);
    const c=lastManualCombine,s=Math.sin(c.yaw),co=Math.cos(c.yaw);
    for(const [u,v] of [[0,0],[-.67,-.80],[.67,-.80],[-.93,1.27],[.93,1.27]])
     if(trailerOccupies(t,c.x+u*co+v*s,c.z-u*s+v*co,.05)){compactDriveBlock='combine';return false;}
   }
  }
  const block=compactHaul.driveBlock(x,z,yaw)||compactRack.movementBlock({x,z,yaw},compactHaul.pose);if(block)compactDriveBlock=block;return !block;
 },{forward:3.13,reverse:1.52,wheelbase:.87,steeringLimit:.66,neutralBrake:15,deflect:.55,afterMove(p,d){
  compactHaul.moved(p);
  if(d>.0001){const q=compactRack.work(farm,p,isSandbox);if(isSandbox)noteFreeWork(q);else{compactDirty||=!!q.changed;if(isCampaign&&q.changed&&!campTractorTaught&&compactRack.attached==='plow'&&!farm.get(starterId)?.cover.includes('0')){endTractorLesson();vehicleQuickNotice('Campo arado com o trator!');}}compactWorkNote=q.reason??'';}
 }});
 compactHaul.moved(compactDrive.pose);
}
function startCompact(id=null){
 if(fleetGuard('compact'))return;
 if(isCampaign&&(!campaign.state().tractor||(!walk||vehicleDistance('compact',compactHaul.pose,walk.x,walk.z)>1.1)))return;
 const p=farm.get(Number.isSafeInteger(id)?id:starterId)??farm.list()[0];
 const vacant=(a,b)=>!compactRack.movementBlock(a)&&!compactRack.occupies(b.x,b.z)&&[tractorPose,haul?.pose,lastManualCombine,planeState?.ground?planeState:null].every(other=>
  !other||(Math.hypot(a.x-other.x,a.z-other.z)>2.45&&Math.hypot(b.x-other.x,b.z-other.z)>2.43));
 if(!compactHaul.ensure(p,map.spawn,vacant)){
  if(panel.open)lines('Não há espaço livre para estacionar o trator perto da fazenda.');
  else announce('Não há espaço livre para estacionar o trator perto da fazenda.');
  return;
 }
 if(mode!=='map')leave();
 if(mode!=='map')return;
 setMark(false);closePanel();storeView();
 compactMesh??=createCompactRig(scene);
 compactWorkNote='';compactTraction=createMudTraction(mudPatches,'compact');compactMud=null;newCompactDriver();
 enter('compact',SET7_NAMES.compact);
 compactHitch.hidden=compactTip.hidden=compactWork.hidden=compactSwitch.hidden=false;yardGuide.hidden=!compactYard;
 compactAutoHitch.reset();updateCompactAutoHitch(compactHaul.pose,false);
 compactNotice=0;compactPulse=0;compactDriveBlock=null;drawCompact(.04);
 beginTractorView();syncCompact();save();
}
function drawCompact(dt,travel=0,spin=0){
 if(!compactMesh||!compactHaul?.pose)return;
 compactMesh.render(gradeTractor(compactHaul.pose,'compact'),gradeTractor(compactHaul.trailer,null),{dt,travel,slip:spin,stuck:!!compactMud?.stop,cargo:compactHaul.cargo,crop:compactHaul.crop,
  tipping:compactTipTime>0});
 compactTools?.render(compactRack,compactHaul.pose,dt,travel);
}
function compactUnloadTarget(){
 const silo=compactHaul?.trailer&&logistics?receivingSilo(logistics,world,compactHaul.trailer):null;
 // A moenda da Carreira aceita os três grãos; a do Sandbox mói só trigo.
 const mill=()=>compactHaul.cargo&&!isCampaign&&compactHaul.crop!=='wheat'?{ok:false,reason:'Leve '+(compactHaul.crop==='corn'?'o ':'a ')+grain(compactHaul.crop)+' a um silo.'}:compactHaul.millStatus(truckMill());
 if(!silo)return {silo:null,dock:mill()};
 const dock=compactHaul.millStatus(silo);
 if(dock.ok&&!silo.space){
  // Silo cheio não esconde uma moenda que também está ao alcance.
  const other=mill();
  return other.ok?{silo:null,dock:other}:{silo,dock:{ok:false,reason:'O silo está cheio.'}};
 }
 return {silo,dock:dock.ok?{ok:true,reason:silo.space<compactHaul.cargo?'O silo só tem espaço para '+silo.space+'. O resto fica na carretinha.':'Descarregue na moega do silo.'}:dock};
}
function syncCompact(){
 if(!isCompact())return;
 const d=compactHaul.pose,t=compactHaul.trailer,p=smallNearest(t?.x??d.x,t?.z??d.z);
 const {silo,dock}=compactUnloadTarget(),tool=compactRack.status(d,compactHaul.attached);
 const nearCart=!fleetDamage?.broken('trailer')&&!compactHaul.attached&&!compactRack.attached&&t&&Math.hypot(t.x-d.x,t.z-d.z)<2.35;
 uiText(compactHitch,compactHaul.attached?'Desengatar carretinha':
  tool.id?(tool.detach?'Desengatar ':'Engatar ')+IMPLEMENTS[tool.id].name:nearCart?'Engatar carretinha':'Engate do implemento');
 compactHitch.disabled=Math.abs(d.speed)>.24||compactTipTime>0||(!compactHaul.attached&&!tool.ok&&(!nearCart||tool.id));
 compactTip.hidden=compactHaul.cargo===0;compactTip.disabled=!dock.ok||compactTipTime>0;uiText(compactTip,silo?'Descarregar no silo':'Descarregar '+grain(compactHaul.crop));
 compactWork.hidden=!compactRack.attached;compactWork.disabled=Math.abs(d.speed)>.24||compactTipTime>0;
 if(compactRack.attached)uiText(compactWork,(compactRack.lowered?'Levantar ':'Baixar ')+IMPLEMENTS[compactRack.attached].name);
 compactSwitch.hidden=isCampaign||!p;compactSwitch.disabled=Math.abs(d.speed)>.24||compactTipTime>0;uiText(compactSwitch,'Entrar na colheitadeira');
 if(compactNotice<=0){
  const status=compactBlockText[compactDriveBlock]??mudStatusText[compactMud?.state]??(compactRack.attached?
   compactWorkNote||IMPLEMENTS[compactRack.attached].name+(compactRack.lowered?' baixado · avance no campo.':' engatado · baixe no campo.'):
   compactHaul.cargo?dock.reason:compactHaul.attached?'Desengate a carretinha para buscar um implemento.':tool.id&&tool.reason?tool.reason:nearCart?'Alinhe a carretinha.':toolYardNote(compactYard,d));
  uiText(el('operationInfo'),(compactHaul.cargo||compactHaul.attached?(compactHaul.cargo?LOGISTICS_CROPS[compactHaul.crop]:'Carretinha')+': '+compactHaul.cargo+'/'+CART_LIMIT+' · ':'')+(status||'Pronto para engatar.'));
 }
}
function smallHitch(){
 if(fleetDamage?.broken('trailer')&&!compactRack.attached&&!compactRack.status(compactHaul.pose,false).id&&!compactHaul.attached){smallMessage('Carretinha destruída. Repare no menu Veículos.');return;}
 if(!isCompact()||compactTipTime>0)return;
 const p=compactHaul.pose,tool=compactRack.status(p,compactHaul.attached);
 const detached=compactHaul.attached?'trailer':compactRack.attached;
 const r=!compactHaul.attached&&(compactRack.attached||tool.id)?compactRack.hitch(p,false):compactHaul.hitch();
 if(r.ok){if(detached)compactAutoHitch.hold(detached);compactWorkNote='';drawCompact(.04);save();}
 smallMessage(r.reason);syncCompact();
}
function smallWork(){
 if(!isCompact()||compactHaul.attached||compactTipTime>0)return;
 const r=compactRack.toggle(compactHaul.pose);compactWorkNote='';smallMessage(r.reason);syncCompact();
}
function smallTip(){
 if(fleetDamage?.broken('trailer')){smallMessage('Carretinha destruída. Repare no menu Veículos.');return;}
 if(!isCompact()||compactTipTime>0)return;
 const {silo,dock}=compactUnloadTarget();
 if(!dock.ok){smallMessage(dock.reason);syncCompact();return;}
 const out=silo?compactHaul.deposit({returnBags:(crop,n)=>logistics.store(silo.i,crop,n,(_,q)=>q===n)===n},silo,silo.space):compactHaul.deposit(farm,truckMill());
 if(out.ok){compactTipTime=1.25;drivingTouch.reset();keys.clear();save();}
 smallMessage(silo&&out.ok?out.quantity+' de '+grain(compactHaul.crop)+' no silo.'+(compactHaul.cargo?' Restam '+compactHaul.cargo+' na carretinha.':''):out.reason);syncCompact();
}
function switchSmall(){
 if(isCombine()){
  if(drive.unloading>0)return;
  startCompact(drive.id);return;
 }
 if(!isCompact()||compactTipTime>0||Math.abs(compactHaul.pose.speed??0)>.24)return;
 const q=compactHaul.trailer??compactHaul.pose,p=smallNearest(q.x,q.z);
 if(p)startDrive(p.id,'harvest');
}
function unloadCart(){
 if(!isCombine()||!compactHaul)return;
 if(fleetDamage?.broken('trailer'))return;
 const out=compactHaul.intake(farm,drive.id,drive.d,drive.unloading);
 if(!out.ok){cartUnload.title=out.reason;return;}
 const q=compactHaul.trailer;
 drive.unloadTo={centerX:q.x,centerZ:q.z,height:.77};
 drive.unloading=1;drive.amount=out.quantity;keys.clear();drivingTouch.reset();
 drawCompact(.04);refresh();save();syncDrive(farm.get(drive.id));
}
function moveCompact(dt,dirs){
 const {throttle,turn}=vehicleAxes(compactTipTime>0?new Set():dirs,compactTipTime>0?null:drivingTouch.state);
 if(Math.abs(throttle)>.05||Math.abs(compactDrive.pose.speed)>.1)compactDriveBlock=null;
 compactMud=compactTraction.step(compactDrive.pose,dt,throttle,compactHaul.attached?compactHaul.cargo:0);
 if(compactMud.stop)compactDrive.pose.speed=0;
 const travel=compactDrive.update(dt,compactMud.throttle,turn);
 compactHaul.moved(compactDrive.pose);updateCompactAutoHitch(compactHaul.pose);drawCompact(dt,travel,Math.sign(throttle)*compactMud.spin);applyTractorCamera(dt);
 compactPulse-=dt;compactNotice-=dt;
 if(compactPulse<=0){compactPulse=.12;syncCompact();}
}
function raptorYardOpen(){
 if(!raptorYard)return;
 if(isCampaign){campLocateVehicle('raptor');return;}
 if(mode!=='map')leave();
 if(mode!=='map')return;
 routeMark=null;setMark(false);closePanel();const p=raptorDeal.owned?raptorDrive.state:raptorYard;
 // Look at the nose, with the camera offset so the grille and driver's side both show.
 const a=p.yaw+.72;
 orbit.enabled=true;orbit.target.set(p.x,.74,p.z);
 camera.position.set(p.x+Math.sin(a)*4.9,2.8,p.z+Math.cos(a)*4.9);
 camera.lookAt(orbit.target);orbit.update();
 announce('SET7 Raptor · Toque em Ver ficha para ver o preço e os requisitos.',['Ver ficha',showRaptorSheet]);
 el('raptorYardAccess').hidden=false;
}
function openRaptorYard(){raptorYardOpen();}
function showRaptorSheet(){
 showPanel(raptorDeal.owned?'SET7 Raptor':'SET7 Raptor · Pátio');
 panel.dataset.raptorSheet='1';
 const bank=millTrial.state(),r=raptorDeal.snapshot(),deal=RAPTOR_DEAL,first=flourContract.delivered===FLOUR_GOAL;
 lines('V6 3.0 biturbo · '+RAPTOR.powerCV+' cv · '+RAPTOR.torqueNm+' Nm',
  'Automático de '+RAPTOR.gears+' marchas · 4x4 liga/desliga · Suspensão de longo curso',
  useRigidRaptor?'No Agro: chassi de 3,05 toneladas, suspensão independente e aderência por pneu (parâmetros de jogo).':
  'No Agro: 0 a 100 km/h em cerca de '+RAPTOR.gameZeroTo100.toFixed(1).replace('.',',')+' s e limite de '+RAPTOR.gameMaxKmh+' km/h (valores de jogo).');
 if(!r.owned){
  inventoryRows([['Primeiro pedido de farinha',first?'Concluído':'Pendente'],['Farinha entregue desde a atualização',r.flour+'/'+deal.flour],
   ['Viagens manuais de '+deal.tripMinimum+' ou mais sacas',r.manualTrips+'/'+deal.manualTrips],['Seu saldo',trialMoney(bank.cash)],['Preço',trialMoney(deal.price)]]);
  const buy=button('Comprar SET7 Raptor',()=>{
   if(!saveLocked&&raptorDeal.purchase(first,millTrial.state().cash,millTrial.spendCash)){save();showRaptorSheet();}
  });
  buy.className='helper-primary';buy.disabled=saveLocked||!raptorDeal.eligible(first,bank.cash);panelBody.append(buy);
  lines('A rota automática rende dinheiro e conta para o total de farinha, mas as três viagens grandes precisam ser manuais.');
 }else{
  const b=button('Entrar na Raptor',startRaptor);b.className='helper-primary';panelBody.append(b);
 }
 panelBody.append(button('Ver no pátio',raptorYardOpen));
}
function raptorSay(note){raptorNotice=2.6;uiText(el('operationInfo'),note);}
async function startRaptor(){
 if(fleetGuard('raptor'))return;
 if(isCampaign&&(!campOwned('raptor')||!campNearVehicle('raptor')))return;
 if(loadingRaptor)return;
 if(!ownsRaptor()||!raptorDrive){openRaptorYard();return;}
 if(mode!=='map')leave();
 if(mode!=='map')return;
 if(useRigidRaptor&&(!raptorDrive.state.rigid||raptorTerrainRevision!==earth.revision)){
  loadingRaptor=true;
  try{
   const api=await import('./raptor-rigidbody-001.js?v=008');
   await api.initRaptorRigid();
   if(mode!=='map')return;
   const {pose,mode:traction}=raptorDrive.snapshot();
   const physical=createPhysicalRaptor(api,pose,traction);
   physical.state.headlights=raptorLights;
   raptorDrive.dispose?.();raptorDrive=physical;raptorTerrainRevision=earth.revision;
  }catch(error){
   console.warn('Física experimental indisponível; usando a Raptor clássica.',error);useRigidRaptor=false;
   if(circuitVisual&&!isSandbox){
    scene.remove(circuitVisual);circuitVisual.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
    circuitVisual=addRaptorCircuit(scene,raptorCircuit,false);
   }
  }finally{loadingRaptor=false;}
 }
 setMark(false);closePanel();storeView();raptorPulse=raptorNotice=raptorReplan=0;
 raptorHeld.clear();raptorPointers.clear();
 enter('raptor','SET7 Raptor');document.body.dataset.raptorDriving='true';
 for(const b of raptorControls)b.hidden=false;
 raptorRecover.hidden=isSandbox||!raptorDrive.state.rigid;
 raptorMesh.render(raptorDrive.state);beginTractorView();setRaptorScreen();syncRaptorCab();
 if(!useRigidRaptor&&new URLSearchParams(location.search).get('fisica')!=='classica')raptorSay('Física nova indisponível neste navegador.');
 else raptorSay('Suba os pedais. Freio no topo após parar: ré.');
}
function loopCourse(){return demolition?.isDestroyed('circuito:loop')?null:raptorCircuit;}
function createPhysicalRaptor(api,pose,traction){
 return api.createRaptorRigid(raptorLand,pose,traction,loopCourse()?raptorSteelDeck(loopCourse(),true):null);
}
function switchRaptorMode(){
 if(!isRaptor())return;
 const s=raptorDrive.state,next=s.mode==='2H'?'4H':'2H',out=raptorDrive.select(next);
 if(!out.ok)raptorSay(out.reason);
 else{raptorSay(next==='4H'?'4x4 ligado.':'4x4 desligado · tração traseira.');raptorReplan=0;refreshRaptorRoute();save();}
 syncRaptorCab();
}
function toggleRaptorLights(){
 if(!isRaptor())return;
 raptorLights=!raptorLights;raptorDrive.state.headlights=raptorLights;
 raptorMesh.render(raptorDrive.state);syncRaptorCab();save();
}
function raptorGoal(key){
 const goal={
  rocks:['Pista de pedras',raptorTrail?.rockEntry],
  ford:['Travessia rasa do rio',raptorTrail?.ford?.entry],
  circuit:['Circuito off-road',raptorCircuit?.entry],
  loop:['Entrada do looping',raptorLoopRunup(loopCourse())],
  farm:['Meu campo',isCampaign?campaignPoint('field'):null],shop:['Concessionária SET7',campSites?.shop]
 }[key];
 return goal?.[1]?{key,title:goal[0],point:goal[1]}:null;
}
function setRaptorDestination(key){
 const selected=raptorGoal(key);
 raptorNav=selected?{...selected,route:[],progress:0,arrived:false}:null;
 // Confirm a choice first. Route calculation or WebGL failures must not leave a dead button.
 closePanel();raptorReplan=0;
 raptorGpsHUD.hidden=!raptorNav;
 if(raptorNav)uiText(raptorGpsText,'Calculando: '+raptorNav.title);
 if(isRaptor())raptorSay(raptorNav?'Destino: '+raptorNav.title:'Destino limpo.');
 refreshRaptorRoute();setRaptorScreen();syncRaptorCab();save();
}
function openRaptorDestinations(){
 if(!isRaptor())return;
 showPanel('Destino da Raptor');
 lines('Escolha um destino. A linha azul aparece na multimídia da cabine e no mapa da tela.');
 const list=document.createElement('div');list.className='vehicle-list';panelBody.append(list);
 if(isCampaign){
  vehicleCard(list,'Meu campo','Volte para a lavoura.',()=>setRaptorDestination('farm'));
  vehicleCard(list,'Concessionária SET7','Trace o caminho até a concessionária.',()=>setRaptorDestination('shop'));
 }
 if(raptorTrail.rockEntry)vehicleCard(list,'Pista de pedras','Passe sobre obstáculos de um lado de cada vez.',()=>setRaptorDestination('rocks'));
 if(raptorTrail.ford)vehicleCard(list,'Travessia rasa do rio','Chegue até a margem e use o 4x4.',()=>setRaptorDestination('ford'));
 if(raptorCircuit)vehicleCard(list,'Circuito off-road','Saltos, pedras, costelas, inclinação lateral e looping de aço.',()=>setRaptorDestination('circuit'));
 if(loopCourse()?.path)vehicleCard(list,'Entrada do looping','Alinhe com as setas antes de acelerar. Frear no alto pode derrubar a Raptor.',()=>setRaptorDestination('loop'));
 panelBody.append(button('Limpar destino',()=>setRaptorDestination(null)));
}
function remainingRaptorRoute(){
 if(!raptorNav?.route.length)return [];
 const s=raptorDrive.state,r=raptorNav.route;
 const p=routeProgress(r,s,Math.max(0,raptorNav.progress-3),raptorNav.progress+16);
 raptorNav.progress=Math.max(raptorNav.progress,p.index);
 return r.slice(Math.max(0,raptorNav.progress-1));
}
function refreshRaptorRoute(){
 const selected=raptorNav;
 if(!selected||!raptorDrive){raptorRouteVisual?.show([],null);return;}
 const s=raptorDrive.state,entry=selected.point;
 selected.arrived=Math.hypot(entry.x-s.x,entry.z-s.z)<2.65;
 if(selected.arrived){selected.route=[];selected.progress=0;raptorRouteVisual?.show([],entry);return;}
 // Path to the entrance only; a GPS destination is not an instruction to run the entire lap.
 try {
  selected.route=planRaptorRoute(world,raptorLand,{x:s.x,z:s.z},entry,s.mode!=='2H');
 }catch(e){console.warn('Não foi possível calcular a rota da Raptor.',e);selected.route=[];}
 selected.progress=0;raptorReplan=1.4;raptorRouteVisual?.show(selected.route,entry);
}
function setRaptorScreen(){
 if(!raptorDrive)return;
 const s=raptorDrive.state,nav=raptorNav,r=nav?.arrived?[]:remainingRaptorRoute();
 raptorGpsHUD.hidden=!nav;
 const gfx={world,route:r,pose:s,title:nav?.title,target:nav?.point??null,kph:raptorKmh(s.speed),allWheel:s.mode!=='2H',arrived:nav?.arrived};
 if(nav){
  const ctx=raptorGpsCanvas.getContext('2d');if(ctx)drawRaptorScreen(ctx,raptorGpsCanvas.width,raptorGpsCanvas.height,gfx);
  const distance=Math.round(Math.hypot(nav.point.x-s.x,nav.point.z-s.z));
  uiText(raptorGpsText,nav.arrived?'Chegou: '+nav.title:r.length?nav.title+' · '+distance+' células':'Destino: '+nav.title+' · sem rota livre');
 }
 raptorMesh?.drawGPS(gfx);
}
function syncRaptorCab(){
 if(!isRaptor())return;
 const s=raptorDrive.state,on=s.mode!=='2H';
 uiText(raptorTraction,'4x4: '+(on?'ligado':'desligado'));raptorTraction.setAttribute('aria-pressed',String(on));
 uiText(raptorHeadlights,raptorLights?'Faróis ligados':'Faróis desligados');raptorHeadlights.setAttribute('aria-pressed',String(raptorLights));
 raptorHandbrake.setAttribute('aria-pressed',String(raptorPressed('handbrake')));
 if(raptorNotice>0)return;
 const details=s.note||(on?'4x4':'Tração traseira');
 uiText(el('operationInfo'),Math.round(raptorKmh(s.speed))+' km/h · '+s.gear+' · '+details+(raptorNav?.arrived?' · Chegou ao destino':''));
}
function bindRaptorHold(btn,name){
 btn.addEventListener('pointerdown',e=>{
  if(!isRaptor()||raptorPointers.has(name))return;
  if(e.button!==0&&e.pointerType!=='touch')return;
  e.preventDefault();raptorPointers.set(name,e.pointerId);btn.setPointerCapture?.(e.pointerId);syncRaptorCab();
 });
 function up(e){if(raptorPointers.get(name)===e.pointerId){raptorPointers.delete(name);syncRaptorCab();}}
 for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(type,up);
 btn.addEventListener('keydown',e=>{if(e.key==='Enter'&&isRaptor()){raptorHeld.add(name);e.preventDefault();}});
 btn.addEventListener('keyup',e=>{if(e.key==='Enter')raptorHeld.delete(name);});
}
function moveRaptor(dt,dirs){
 const touch=drivingTouch.state;
 const {turn}=vehicleAxes(dirs,touch);
 const gas=touch.throttleHeld?touch.throttle:Number(dirs.has('up'));
 const handbrake=raptorPressed('handbrake'),current=raptorDrive.state;
 const {throttle,brake,reverse}=raptorPedals.sample(dt,{gas,brake:Math.max(touch.brake,Number(dirs.has('down')||raptorPressed('brake'))),speed:current.speed,grounded:!current.airborne&&!current.recovering&&(current.rigid?.up??1)>.45,handbrake});
 drivingTouch.showReverse(reverse);
 if(isSandbox&&!current.airborne&&!current.recovering&&current.loopAngle==null&&!brake&&(Math.abs(throttle)>.01||Math.abs(current.speed)>.06)){
  const d=Math.sign(Math.abs(current.speed)>.12?current.speed:throttle)*Math.min(.55,Math.max(.025,Math.abs(current.speed)*dt));
  fellVehicleTrees('raptor',current,{x:current.x+Math.sin(current.yaw)*d,z:current.z+Math.cos(current.yaw)*d,yaw:current.yaw+d*Math.tan(current.steer??0)/2.7});
 }
 const s=raptorDrive.step(dt,throttle,turn,{brake,handbrake,headlights:raptorLights});
 raptorMesh.render(s,s.travel);if(!s.airborne&&!s.recovering&&s.loopAngle==null)raptorDirt?.emit(s,dt,throttle);applyTractorCamera(dt);
 raptorReplan-=dt;
 if(raptorNav&&raptorReplan<=0){
  const near=Math.hypot(raptorNav.point.x-s.x,raptorNav.point.z-s.z)<2.65;
  if(near&&!raptorNav.arrived||!raptorNav.arrived&&routeProgress(remainingRaptorRoute(),s).distance>6)refreshRaptorRoute();else raptorReplan=1.4;
 }
 raptorNotice-=dt;raptorPulse-=dt;if(raptorPulse<=0){
  raptorPulse=.10;syncRaptorCab();if(raptorNav||tractorCam?.first)setRaptorScreen();
 }
}
function vehicleCard(list,name,detail,action=null){
 const card=button('',action);card.className='vehicle-card';card.disabled=!action;
 const title=document.createElement('strong'),text=document.createElement('small');
 title.textContent=name;text.textContent=detail;
 card.append(title,text);list.append(card);
}
function vehicleGroup(title){
 const head=document.createElement('h3'),list=document.createElement('div');head.className='panel-group';head.textContent=title;list.className='vehicle-list';
 panelBody.append(head,list);return list;
}
function vehicleScreen(title,description){
 showPanel(title);panel.dataset.vehicles='';
 lines(description);
 const list=document.createElement('div');list.className='vehicle-list';panelBody.append(list);return list;
}
function chooseCombineField(){
 if(garageTransit&&lastManualCombine&&farm.get(lastManualCombine.id)){startDrive(lastManualCombine.id,'harvest');return;}
 const fields=farm.list();
 if(fields.length===1){startDrive(fields[0].id,'harvest');return;}
 const list=vehicleScreen(SET7_NAMES.combine,'Em qual campo você quer entrar na colheitadeira?');
 for(const p of fields){
  const state=p.tank?'Grãos no tanque':FIELD_LOOKUP[farm.stage(p)].label;
  vehicleCard(list,'Campo '+p.id,cropName(p)+' · '+state,()=>startDrive(p.id,'harvest'));
 }
 panelBody.append(button('Voltar aos veículos',showVehicles));
}
function garageAlive(){return !!garageSite&&!garageDestroyed;}
function campNearGarage(){return !!walk&&garageContains(garageSite,walk.x,walk.z,2);}
const garageName=id=>SET7_NAMES[id]??campAux[id]?.spec.name??CAMP_FLEET[id]?.name??id;
function garagePose(id){
 if(id==='compact')return compactHaul?.pose;
 if(id==='combine')return lastManualCombine??combinePark;
 return campVehiclePose(id);
}
function garageOwned(id){
 if(isCampaign){if(id==='compact')return campaign.state().tractor;if(id==='combine')return campaign.state().combine;return campOwned(id)&&!!garagePose(id);}
 if(id==='raptor')return !!ownsRaptor();
 if(id==='combine')return !!lastManualCombine||!!combinePark;
 return !!garagePose(id);
}
function garageBlockedReason(id){
 const p=garagePose(id);
 if(!garageOwned(id)||!p)return 'Veículo ainda não disponível.';
 if(id==='meca'&&(campAux.meca?.controller?.jumping||campAux.meca?.grip?.held))return 'Espere o MECA aterrissar.';
 if(Math.abs(p.speed??0)>.35||p.airborne||p.fallen||p.recovering||p.rigid?.up<.55)return 'Pare o veículo em solo firme.';
 if(id==='plane'&&(!p.ground||p.recovery>0))return 'Pouse e pare o avião.';
 if(id==='truck'&&haul.active)return 'Pause a rota automática do caminhão.';
 if((id==='tractor'||id==='combine')&&(helpers.activeId!==null||helpers.itineraryRunning))return 'Pause os ajudantes primeiro.';
 if(id==='combine'&&!parkedManual&&!helperCombine)return 'Entre na colheitadeira e estacione-a primeiro.';
 if(id==='tractor'&&(earth.mounted||largeRack?.attached))return 'Desengate a pá ou o implemento no pátio.';
 if(id==='compact'&&(compactHaul.attached||compactRack?.attached))return 'Desengate a carretinha ou o implemento primeiro.';
 if(id==='backhoe'&&(!rearTransport(campAux.backhoe.joints)||campAux.backhoe.joints.legs>.001))return 'Recolha o braço e os estabilizadores.';
 if(towing.cable)return 'Solte o cabo de reboque.';
 if(isCampaign&&(!campNearGarage()||!garageContains(garageSite,p.x,p.z,5)))return 'Conduza o veículo até a garagem e aproxime-se a pé.';
 return '';
}
function garageBayFree(id,q){
 const [w,nose,tail]=VEHICLE_BODY[id]??[1,1.5,1.5];
 const parked=GARAGE_IDS.filter(k=>k!==id&&garageOwned(k)).map(k=>[k,garagePose(k)]);
 const radius=id==='plane'?3.1:w;const h=earth.height(q.x,q.z);
 for(let u=-radius;u<=radius+.001;u+=radius/2)for(let v=-tail;v<=nose+.01;v+=(tail+nose)/6){
  if(id==='plane'&&!vehicleCovers(id,q,q.x+u*Math.cos(q.yaw)+v*Math.sin(q.yaw),q.z-u*Math.sin(q.yaw)+v*Math.cos(q.yaw),.08))continue;
  const x=q.x+u*Math.cos(q.yaw)+v*Math.sin(q.yaw),z=q.z-u*Math.sin(q.yaw)+v*Math.cos(q.yaw),i=world.idx(Math.round(x),Math.round(z));
  if(i<0||!canWalk(x,z)||farm.contains(i)||Math.abs(earth.height(x,z)-h)>.35||trailerOccupies(compactHaul?.trailer,x,z,.12)||compactRack?.ownOccupies(x,z)||largeRack?.ownOccupies(x,z)||parked.some(([k,p])=>vehicleCovers(k,p,x,z,.22)))return false;
 }
 return true;
}
// Validate real free space, including the full vehicle and anything
// attached to it. No tree is felled, no collision is disabled for recovery.
function recoveryClear(id,q,others){
 const [w,nose,tail]=VEHICLE_BODY[id]??[.68,1,1.1],h=earth.height(q.x,q.z);
 if(!Number.isFinite(h)||world.idx(Math.round(q.x),Math.round(q.z))<0)return false;
 const free=(x,z)=>canWalk(x,z)&&!(riverTrial?.depth(x,z)>.09)&&Math.abs(earth.height(x,z)-h)<(id==='plane'?.22:.34)&&!others.some(t=>t.contains(x,z));
 const box=(p,width,front,back,plane=false)=>{
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),nx=Math.ceil(2*width/.32),nz=Math.ceil((front+back)/.32);
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
   const u=-width+2*width*i/nx,v=-back+(front+back)*j/nz;
   const x=p.x+u*c+v*s,z=p.z-u*s+v*c;
   if(plane&&!vehicleCovers('plane',p,x,z,.19))continue;
   if(!free(x,z))return false;
  }
  return true;
 };
 if(!box(q,id==='plane'?3.2:w+.10,id==='tractor'&&earth.mounted?2.25:nose+.10,tail+.10,id==='plane'))return false;
 if(id==='backhoe'&&!backhoeTerrainPassable(q,earth.height))return false;
 if(id==='meca'&&!mecaClear(q))return false;
 if(id==='truck'&&!canHaulAt(heavyDriveWorld('truck'),q.x,q.z,q.yaw))return false;
 if(id==='compact'){const land=heavyDriveWorld('compact');if(!compactClear(land,q))return false;
  if(compactHaul.attached){const trailer=parkedTrailerBehind(q);if(!box(trailer,.63,.98,.80)||!compactClear(land,trailer,true))return false;}
 }
 const rack=id==='compact'?compactRack:id==='tractor'?largeRack:null;
 if(rack?.attached){
  const pin=rack.getPos(rack.attached,q);
  if(!pin||!box(pin,1.65,1.0,1.1))return false;
 }
 return true;
}
function recoverActiveVehicle(){
 if(!isSandbox||mode==='map'||mode==='walk'||saveLocked)return;
 if(aux?.id==='meca'&&aux.grip.held){exitNotice='Solte a carga antes de recuperar o MECA.';exitNoticeUntil=last+2500;return;}
 const id=mode==='drive'?'tractor':mode,p=mode==='plane'?planeState:tractorState();if(!p)return;
 drivingTouch.reset();loaderTouch.reset();resetExcInputs();resetFlightTouch();keys.clear();loaderKeys.clear();raptorHeld.clear();raptorPointers.clear();
 const omit=new Set([id]);
 if(id==='compact'){if(compactHaul.attached)omit.add('trailer');if(compactRack?.attached)omit.add('small:'+compactRack.attached);}
 if(id==='tractor'){if(earth.mounted)omit.add('loader');if(largeRack?.attached)omit.add('big:'+largeRack.attached);}
 const others=fleetTargets().filter(t=>!omit.has(t.id));
 const clear=q=>recoveryClear(id,q,others);
 const q=recoveryPose(p,clear)??recoveryPose(p,clear,{step:1,radius:36,minDistance:18});
 if(!q){exitNotice='Não encontrei espaço seguro nas proximidades. Nada foi movido.';exitNoticeUntil=last+4000;uiText(el('operationInfo'),exitNotice);return;}
 const next={...q,speed:0,steer:0};
 if(towing.cable)releaseTow();
 if(aux){
  const v=aux;v.controller?.stop?.();v.down=false;
  if(v.controller?.relocate){if(!v.controller.relocate(next))return;v.pose=v.controller.pose;}
  else Object.assign(v.pose,next);
  if(id==='backhoe'){v.joints={...BACKHOE_PARK};v.legTarget=0;v.credit=0;v.parking=false;if(v.station==='rear')deployBackhoe(v);syncBackhoe();}
  if(id==='excavator'){v.arm=excavatorArm(PARK);v.goal=null;v.digCredit=0;syncExc();}
  if(id==='grader'){v.pass=v.engage=0;v.gradePrev={...next};}
  drawAux(v,0,0);
 }else if(isRaptor()){
  if(raptorDrive.relocate)raptorDrive.relocate(next);
  else raptorDrive=createRaptorDrive(bikeLand??raptorLand,next,raptorDrive.state.mode);
  raptorDrive.state.headlights=raptorLights;raptorMesh.render(raptorDrive.state);refreshRaptorRoute();setRaptorScreen();
 }else if(isCompact()){
  const pose=compactDrive.pose;if(!compactHaul.relocate(next))return;Object.assign(pose,next);compactHaul.moved(pose);
  compactRack?.raise();drawCompact(.016);
 }else if(isTruck()){
  if(haul.active)haul.pause();haul.tow(next);mountTruckDrive();truckMesh.render(gradeTractor(haul.pose,'truck'),0,haul.cargo);
 }else if(mode==='plane'){
  Object.assign(planeState,next,{y:planeFloor(q.x,q.z),power:0,pitch:0,bank:0,ground:true,recovery:0,assist:null});planeSpraying=false;planeMesh.render(planeState,0,false,planeState.y);applyPlaneCamera(.016,true);
 }else if(drive){drive.d.relocate(next);drive.unloading=0;drive.unloadTo=null;syncDrive(farm.get(drive.id),0);}
 else if(tractorDrive){Object.assign(tractorDrive.pose,next);if(earth.mounted)tractor.configureLoader({arm:-.28,tilt:-.21});largeRack?.raise();tractor.render(gradeTractor(tractorDrive.pose));largeTools?.render(largeRack,tractorDrive.pose,.1);}
 else return;
 if(mode!=='plane')applyTractorCamera(.016,true);
 save();exitNotice='Veículo recuperado em espaço livre próximo.';exitNoticeUntil=last+4000;uiText(el('operationInfo'),exitNotice);
}
function garageMove(id,q){
 const p={x:q.x,z:q.z,yaw:q.yaw,speed:0,steer:0};
 if(campAux[id]){const v=campAux[id];v.controller?.dispose?.();v.controller=null;v.pose=p;v.down=false;drawAux(v,0,0);}
 else if(id==='tractor'){tractorPose=p;tractor.render(gradeTractor(p));largeTools?.render(largeRack,p,.1);}
 else if(id==='compact'){compactHaul.moved(p);drawCompact(.016);}
 else if(id==='truck'){if(!haul.tow(p))return false;truckMesh?.render(gradeTractor(p,null),0,haul.cargo);}
 else if(id==='raptor'){
  const traction=raptorDrive.state.mode;raptorDrive.dispose?.();raptorDrive=createRaptorDrive(bikeLand??raptorLand,p,traction);raptorTerrainRevision=-1;
  raptorDrive.state.headlights=raptorLights;raptorMesh.render(raptorDrive.state);refreshRaptorRoute();setRaptorScreen();
 }else if(id==='plane'){
  Object.assign(planeState,p,{y:planeFloor(p.x,p.z),power:0,pitch:0,bank:0,ground:true,recovery:0,assist:null});planeMesh.render(planeState,0,false,planeState.y);
 }else if(id==='combine'){
  const old=lastManualCombine??combinePark,field=farm.get(old?.id);if(!field)return false;
  if(!parkedManual)return false;
  garageTransit=true;lastManualCombine={...p,id:old.id};combinePark=null;
  parkedManual.visual.render({...gradeTractor(lastManualCombine,'combine'),down:false,load:field.tank/harvestTankCapacity(field)});
 }else return false;
 return true;
}
function parkInGarage(id){
 if(!garageAlive()||saveLocked||!garage||garage.stored(id)||mode!=='map'&&mode!=='walk')return;
 const reason=garageBlockedReason(id);if(reason){showGarage(reason);return;}
 const slot=garage.available(id,q=>garageBayFree(id,q));
 if(!slot){showGarage('Não há vaga livre e segura para esse veículo.');return;}
 if(garage.park(id,slot,q=>garageMove(id,q))){save();showGarage(garageName(id)+' guardado na vaga '+(slot.id+1)+'.');}
 else showGarage('Não foi possível guardar. Nenhum veículo foi removido.');
}
function retrieveGarage(id){
 if(!garageAlive()||saveLocked||!garage?.stored(id))return;
 if(isCampaign&&!campNearGarage()){showGarage('Vá até a garagem para retirar a máquina.');return;}
 const p=garagePose(id);if(!p){garage.retrieve(id);save();showGarage('O veículo não está mais nesta vaga.');return;}
 garage.retrieve(id);save();closePanel();
 if(walk)leave();
 if(mode==='map'){viewAt(p.x,p.z,9);announce(garageName(id)+(isCampaign?' retirado. Aproxime-se a pé para entrar.':' retirado. Use Veículos para pilotar.'),isCampaign?['Caminhar',()=>startWalk()]:['Veículos',showVehicles]);}
}
function showGarage(note=''){
 if(!garageAlive()||!garage)return;
 showPanel('Garagem Agro');lines(note||'Guarde máquinas paradas numa vaga real. Retire para voltar a dirigir. A carga e o estado do veículo continuam os mesmos. Veículos ainda não adquiridos ou iniciados aparecem após ficarem disponíveis.',garage.snapshot().length+' de 12 vagas ocupadas.');
 const buttons=document.createElement('div');buttons.className='rows';
 buttons.append(button('Ver garagem no mapa',()=>{closePanel();if(walk)leave();if(mode==='map')viewAt(garageSite.x+14,garageSite.z+11,30);}));
 buttons.append(button('Voltar aos veículos',()=>{if(isCampaign)closePanel();else showVehicles();}));panelBody.append(buttons);
 const list=document.createElement('div');list.className='vehicle-list';panelBody.append(list);
 for(const id of GARAGE_IDS){
  if(!garageOwned(id))continue;
  if(garage.stored(id)){const slot=garage.slot(id);vehicleCard(list,'Retirar · '+garageName(id),'Guardado · vaga '+(slot.id+1),!saveLocked?()=>retrieveGarage(id):null);}
  else{const reason=garageBlockedReason(id);vehicleCard(list,'Guardar · '+garageName(id),reason||'Disponível · atribuir vaga',!reason&&!saveLocked?()=>parkInGarage(id):null);}
 }
 if(!GARAGE_IDS.some(garageOwned))lines('Nenhum veículo adquirido ainda.');
}
function setupGarage(saved){
 const all=GARAGE_IDS.map(id=>[id,garagePose(id)]);
 if(!garageSite){
  const exclude=[compactYard,largeYard,raptorYard,earth.stand,campHome,campSites?.shop,campSites?.mill,...trialStops].filter(Boolean);
  garageSite=locateGarage(world,map.spawn,(i,x,z)=>!world.waterAt(i)&&world.land[i]==null&&!world.grid[i]&&!world.publicRoads.mask[i]&&!world.publicRoads.buildings[i]&&!world.protectedCells.has(i)&&!farm.contains(i)&&!earth.hasGround(x,z)&&!env.agricultureBlocked(i,x,z)&&!world.agroSolids.has(i)&&!onAirstrip(airstrip,x,z)&&!circuitAt(raptorCircuit,x,z).track&&!exclude.some(p=>Math.hypot(x-p.x,z-p.z)<5)&&!all.some(([id,p])=>vehicleCovers(id,p,x,z,.6))&&!raptorTrail?.rocks.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+1));
 }
 if(!garageSite)return;
 garage=createGarage(garageSite,saved?.stored);garage.reconcile(garagePose);
 garageModel=createGarageModel(scene,garageSite,earth.height);
 if(demolition){
  demolition.register({id:'garagem:agro',nodes:[garageModel.group],parts:structureParts([garageModel.structure]),blocks:(x,z,r)=>garageModel.blocks(x,z,r),resistance:2.5,onDestroy(){garageDestroyed=true;garage.releaseAll();env.refreshAgriculture({...garageSite,...GARAGE_SIZE});}});
 }else for(const post of garageModel.posts){const i=world.idx(Math.round(garageSite.x+post.position.x),Math.round(garageSite.z+post.position.z));world.agroSolids.add(i);}
 env.refreshAgriculture({...garageSite,...GARAGE_SIZE});
}
function showVehicles(){
 if(isCampaign){campaignVehicles();return;}
 showPanel('Veículos');panel.dataset.vehicles='';lines('Escolha um veículo para entrar.');
 const readyTruck=!!(haul?.pose||truckPickup()),hasFields=farm.list().length>0;
 const auxCard=(list,id)=>{if(campAux[id])vehicleCard(list,CAMP_FLEET[id].name,CAMP_FLEET[id].help,()=>startAux(id));};
 if(garageAlive()||fleetDamage){
  const care=vehicleGroup('Garagem e manutenção');
  if(garageAlive())vehicleCard(care,'Garagem','Guardar e retirar veículos · '+garage.snapshot().length+'/12 vagas.',showGarage);
  if(fleetDamage)vehicleCard(care,'Reparar máquinas e implementos','Recupere o que foi danificado.',repairFleet);
 }
 const crop=vehicleGroup('Lavoura');
 vehicleCard(crop,SET7_NAMES.compact,'Trabalhe no campo ou leve grãos com a carretinha.',()=>startCompact());
 auxCard(crop,'medium');
 vehicleCard(crop,SET7_NAMES.tractor,isSandbox?'Engate o arado e prepare qualquer solo livre.':'A pá removível fica no pátio. Veja Terraplanagem.',startTractor);
 auxCard(crop,'tracked');
 vehicleCard(crop,SET7_NAMES.combine,hasFields?'Colha e descarregue os grãos.':'Demarque um campo para usar a colheitadeira.',hasFields?chooseCombineField:null);
 vehicleCard(crop,SET7_NAMES.plane,planeMesh?'Decole da pista e adube a lavoura.':'Não há pista disponível nesta partida.',planeMesh?startPlane:null);
 if(['excavator','backhoe','grader','meca'].some(id=>campAux[id])){
  const works=vehicleGroup('Obras e máquinas pesadas');
  if(campAux.excavator)vehicleCard(works,EXCAVATOR.name,'Lança, giro da cabine e concha de escavação.',()=>startAux('excavator'));
  if(campAux.backhoe)vehicleCard(works,BACKHOE.name,'Duas conchas · direção e estabilizadores hidráulicos.',()=>startAux('backhoe'));
  if(campAux.grader)vehicleCard(works,GRADER.name,'Lâmina de corte e aterro.',()=>startAux('grader'));
  if(campAux.meca)vehicleCard(works,MECA.name,'Caminhada bípede, superpulo hidráulico e engates para garra e serra.',()=>startAux('meca'));
 }
 const road=vehicleGroup('Transporte e trilha');
 vehicleCard(road,SET7_NAMES.truck,readyTruck?'Carregue farinha, fubá ou óleo e faça entregas.':'Disponível depois de instalar uma moenda ou montar um depósito.',readyTruck?startHaul:null);
 auxCard(road,'utv');auxCard(road,'bike');
 if(raptorYard)vehicleCard(road,'SET7 Raptor',raptorDeal.owned?'Picape da fazenda · GPS e 4x4.':'Em exposição na Loja Agrícola. Veja como desbloquear.',raptorDeal.owned?startRaptor:openRaptorYard);
 if(!compactYard&&!largeYard&&!earth?.stand&&!raptorCircuit&&!mudPatches.length)return;
 const places=vehicleGroup('Pátios e locais'),fromMap=open=>()=>{if(mode==='walk')leave();open();};
 if(compactYard)places.append(button('Pátio do trator pequeno',fromMap(()=>showToolsYard(compactYard))));
 if(largeYard)places.append(button('Pátio do trator grande',fromMap(()=>showToolsYard(largeYard))));
 if(earth?.stand)places.append(button('Terraplanagem e pá carregadeira',fromMap(showEarthMenu)));
 if(raptorCircuit)places.append(button('Ver circuito off-road',()=>{
  setRaptorDestination('circuit');
  const center=circuitToWorld(raptorCircuit,12,23);
  if(mode!=='map'){leave();if(mode!=='map')return;}
  closePanel();viewAt(center.x,center.z,46);announce('Circuito da Raptor · linha azul até a entrada. Rampas, costela e trecho inclinado.');
 }));
 if(mudPatches.length)places.append(button('Mostrar lama perto da fazenda',()=>{
  const p=mudPatches[0];if(mode!=='map'){leave();if(mode!=='map')return;}
  closePanel();viewAt(p.x,p.z,8);
  announce('Trecho de lama · Passe pela parte seca ou volte de ré se atolar.');
 }));
}
function bind(){
 el('construction').onclick=openLogisticsBuild;el('logisticsConfirm').onclick=commitLogistics;
 el('logisticsRotate').onclick=turnLogistics;
 el('logisticsMirror').onclick=()=>{buildFlip=!buildFlip;drawLogisticsDraft();};
 el('logisticsCancel').onclick=endLogisticsBuild;el('logisticsSelect').onclick=openLogisticsBuild;
 el('mapNoticeClose').onclick=hideNotice;quickMenu.hidden=false;quickMenu.onclick=toggleQuickMenu;setQuickMenu(false);
 el('careerAction').onclick=el('careerFocus').onclick=careerAction;el('careerCrop').onclick=()=>{if(walk&&careerHint?.pick&&!panel.open)campaignCropMenu();};el('boardVehicle').onclick=boardNearbyVehicle;el('quickDetach').onclick=()=>quickDetach();el('quickDetachLoader').onclick=()=>quickDetach(1);
 const canvas=renderer.domElement,taps=new Map();
 const mapTouch=bindMapTouch(canvas,{active:()=>mode==='map'&&orbit.enabled&&!panel.open&&document.body.dataset.menuOpen!=='true',pan:panMap,transform:transformMap,tap:mapTap});
 canvas.addEventListener('pointerdown',e=>{
  if(panel.open||e.button!==0)return;
  if(mode==='walk'||mode==='plane'||hasVehicleView()){if((mode==='walk'||mode==='plane')&&lookDrag)return;lookDrag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);return;}
  if(mode!=='map')return;
  // Tocar no mapa com o menu aberto só fecha o menu.
  if(document.body.dataset.menuOpen==='true'){setQuickMenu(false);return;}
  taps.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:taps.size>0});
  if(taps.size>1)for(const p of taps.values())p.moved=true;
 });
 canvas.addEventListener('pointermove',e=>{
  if(lookDrag?.id===e.pointerId&&(mode==='walk'||mode==='plane'||hasVehicleView())){
   const dx=(e.clientX-lookDrag.x)*.008,dy=(e.clientY-lookDrag.y)*.008;
   if(walk){walk.yaw+=dx;walk.pitch=Math.max(-1.24,Math.min(1.24,walk.pitch-dy));}
   else if(planeView){planeView.yaw=Math.max(-1.6,Math.min(1.6,planeView.yaw-dx));planeView.pitch=Math.max(-.45,Math.min(.45,planeView.pitch-dy));}
   else if(tractorCam?.first){tractorCam.look=Math.max(-1.16,Math.min(1.16,tractorCam.look+driverLookShift(dx)));tractorCam.pitch=Math.max(-.68,Math.min(.45,tractorCam.pitch-dy));}
   else if(tractorCam){tractorCam.orbit-=dx;tractorCam.elevation=Math.max(-.40,Math.min(.90,tractorCam.elevation-dy));}
   lookDrag.x=e.clientX;lookDrag.y=e.clientY;return;
  }
  const p=taps.get(e.pointerId);if(p&&Math.hypot(p.x-e.clientX,p.y-e.clientY)>7)p.moved=true;
 });
 canvas.addEventListener('pointerup',e=>{
  if(lookDrag?.id===e.pointerId)lookDrag=null;
  const p=taps.get(e.pointerId);taps.delete(e.pointerId);if(p&&!p.moved&&mode==='map')mapTap(e);
 });
 canvas.addEventListener('pointercancel',e=>{taps.delete(e.pointerId);if(lookDrag?.id===e.pointerId)lookDrag=null;});
 window.addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&!panel.open&&!e.repeat){e.preventDefault();toggleQuickMenu();return;}
  if(mode==='map'&&buildType&&e.code==='Escape'){endLogisticsBuild();return;}
  if(mode==='map'&&!panel.open&&e.code==='Escape'){setQuickMenu(false);return;}
  if(mode==='map'||panel.open)return;
  if(aux?.id==='meca'&&e.code==='KeyE'){e.preventDefault();if(!e.repeat)toggleMecaGrip();return;}
  if(aux?.id==='meca'&&e.code==='Space'){e.preventDefault();if(!e.repeat)mecaJump();return;}
  if(aux?.id==='excavator'&&['KeyT','KeyG','KeyY','KeyH'].includes(e.code)){e.preventDefault();excTrackKeys.add(e.code);return;}
  if(isCoop&&walk&&!e.repeat&&(e.code==='Space'||e.code==='KeyE')){e.preventDefault();coopWork();return;}
  if(aux&&!e.repeat&&e.code==='KeyE'){e.preventDefault();swapAuxTool();return;}
  if((isCampaign||isSandbox)&&walk&&!e.repeat&&e.code==='Space'){e.preventDefault();toggleHand();return;}
  if((tractorDrive&&earth.mounted||(aux?.id==='excavator'&&aux.working||aux?.id==='backhoe'))&&['KeyI','KeyJ','KeyK','KeyL'].includes(e.code)){e.preventDefault();loaderKeys.add(e.code);return;}
  if(isCompact()&&!e.repeat&&e.code==='KeyE'){e.preventDefault();smallTip();return;}
  if(isCompact()&&!e.repeat&&e.code==='Space'){e.preventDefault();smallWork();return;}
  if(tractorDrive&&!e.repeat&&e.code==='KeyE'){e.preventDefault();applyLargeHitch();return;}
  if(isRaptor()){
   if(e.code==='KeyB'||e.code==='Space'){e.preventDefault();raptorHeld.add(e.code==='KeyB'?'brake':'handbrake');return;}
   if(!e.repeat&&['KeyT','KeyH','KeyG'].includes(e.code)){
    e.preventDefault();if(e.code==='KeyT')switchRaptorMode();if(e.code==='KeyH')toggleRaptorLights();if(e.code==='KeyG')openRaptorDestinations();return;
   }
  }
  if(isTruck()&&!e.repeat&&e.code==='KeyE'){e.preventDefault();truckAction(haul.cargo&&haul.atShop?'drop':'load');return;}
  if(mode==='plane'){
   if(!flightCodes.has(e.code))return;
   e.preventDefault();flightKeys.add(e.code);
   if(!e.repeat){if(e.code==='KeyC')togglePlaneView();if(e.code==='KeyL')assistPlane();if(e.code==='Space')togglePlaneSpray();if(e.code==='Escape')exitOperation();}
   return;
  }
  if(Object.hasOwn(keyDir,e.code)){e.preventDefault();if(!e.repeat)keys.set(e.code,keyDir[e.code]);}
  if(e.repeat)return;
  if(e.code==='Escape')exitOperation();if(e.code==='KeyC')toggleTractorCamera();if(e.code==='Space'){if(tractorDrive){if(largeRack.attached)applyLargeWork();else if(earth.mounted)workEarth(true);}else toggle();}if(e.code==='KeyE'){if(walk)inspectAhead();else emptyTank();}
 });
 window.addEventListener('keyup',e=>{keys.delete(e.code);flightKeys.delete(e.code);loaderKeys.delete(e.code);excTrackKeys.delete(e.code);
  if(e.code==='KeyB')raptorHeld.delete('brake');if(e.code==='Space')raptorHeld.delete('handbrake');
 });window.addEventListener('blur',()=>{mapTouch.reset();resetExcInputs();if(aux?.id==='excavator')aux.controller?.stop?.();if(aux?.id==='backhoe'){drivingTouch.reset();loaderTouch.reset();if(aux.pose)aux.pose.speed=0;}walkingTouch.reset();keys.clear();loaderKeys.clear();resetFlightTouch();raptorHeld.clear();raptorPointers.clear();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){mapTouch.reset();resetExcInputs();if(aux?.id==='excavator')aux.controller?.stop?.();if(aux?.id==='backhoe'){drivingTouch.reset();loaderTouch.reset();if(aux.pose)aux.pose.speed=0;}walkingTouch.reset();keys.clear();loaderKeys.clear();resetFlightTouch();raptorHeld.clear();raptorPointers.clear();lookDrag=null;save();}});
 el('arrivalSkip').onclick=finishArrival;
 el('handTool').onclick=isCoop?coopWork:toggleHand;el('handChoose').onclick=chooseSandboxHand;
 if(isCoop)el('coopInvite').onclick=coopInvite;
 el('save').onclick=()=>save(true);el('gameMenu').onclick=()=>{routeMark=null;setMark(false);showGameMenu();};el('walk').onclick=()=>startWalk();el('inspectWalk').onclick=inspectAhead;
 planeCamera.onclick=togglePlaneView;planeAssist.onclick=assistPlane;planeSpray.onclick=togglePlaneSpray;
 planeSwap.onclick=()=>{planeInvert=!planeInvert;resetFlightTouch();flightFace();save();};
 compactHitch.onclick=smallHitch;compactTip.onclick=smallTip;compactWork.onclick=smallWork;compactSwitch.onclick=switchSmall;cartUnload.onclick=unloadCart;
 tractorCamera.onclick=toggleTractorCamera;el('mecaJump').onclick=mecaJump;el('mecaEquip').onclick=toggleMecaEquip;el('mecaSawEquip').onclick=toggleMecaSawEquip;el('mecaGrip').onclick=toggleMecaGrip;el('mecaWrist').onclick=()=>{if(aux?.id==='meca'&&!aux.controller.jumping&&!aux.grip.held?.drop){mecaRight.reset();aux.grip.toggleWrist();syncMeca();}};
 loaderHitch.onclick=applyLoaderHitch;guidanceEarth.onclick=earthHint;
 scoopButton.onclick=()=>workEarth(true);el('excScoop').onclick=()=>aux?.id==='backhoe'?scoopBackhoe(aux):scooping(aux,true);el('backhoeMode').onclick=switchBackhoe;el('backhoeLegs').onclick=backhoeLegs;el('excSetup').onclick=showExcControls;
 el('helpersMenu').onclick=()=>{
  const p=farm.get(helpers.activeId??starterId)??farm.list()[0];
  if(!p){setQuickMenu(false);announce('Demarque um campo antes de chamar ajudantes.',['Demarcar campo',beginFieldMark]);return;}
  routeMark=null;setMark(false);if(helpers.itineraryRunning)configureItinerary(p.id);else configureHelpers(p.id);
 };
 el('homePlot').onclick=()=>{routeMark=null;setMark(false);if(isCampaign)campaignFields();else{setQuickMenu(false);goHome();}};el('mark').onclick=()=>{routeMark=null;setMark(!marking);};
 el('earthMenu').onclick=()=>{setMark(false);showEarthMenu();};
 el('close').onclick=closePanel;panel.addEventListener('close',()=>{inspectId=null;});
 el('operationPerformance').onclick=showPerformance;el('vehicleRecover').onclick=recoverActiveVehicle;
 el('garageAccess').onclick=()=>{if(mode!=='map'&&mode!=='walk'){const p=mode==='plane'?planeState:tractorState();if(!p||Math.abs(p.speed??0)>.24||mode==='plane'&&!p.ground||p.airborne){uiText(el('operationInfo'),'Pare em solo firme antes de acessar a garagem.');return;}exitOperation();if(mode!=='walk')return;}showGarage();};
 el('auxTool').onclick=swapAuxTool;el('towCable').onclick=openTow;
 bikeRecover().onclick=()=>{
  if(!['bike','utv'].includes(aux?.id)||!aux.controller.recover?.())return;
  drawAux(aux,0,0);syncAux();applyTractorCamera(.016,true);save();
 };el('exit').onclick=exitOperation;implement.onclick=toggle;unload.onclick=emptyTank;
 el('fieldMarkCancel').onclick=el('cancel').onclick=()=>{const pending=routeMark;routeMark=null;setMark(false);if(pending)routeReview(pending.d);};
 el('confirm').onclick=()=>{
  const r=farm.add(draft);if(!r.ok)return;
  const busy=isCampaign&&farm.get(starterId),keep=!!busy&&(busy.plantedAt!==null||busy.cover.includes('2')||!!busy.tank);
  if(isCampaign){if(!keep)selectCareerField(r.plot.id);}else if(!starterId)starterId=r.plot.id;
  const pending=routeMark;routeMark=null;setMark(false);refresh(r.plot);save();
  if(pending)routeChooseCrop(pending.d,pending.index,r.plot.id);else if(keep)campaignField(r.plot.id,'Campo criado. O objetivo continua no Campo '+busy.id+', que ainda tem safra.');else inspect(r.plot.id);
 };
 orderButton.onclick=()=>{if(isCampaign)campaignGuide();else{setMark(false);if(ordersOpen())showShopOrders();else showFlourOrder();}};
 el('vehicles').onclick=el('linkFleet').onclick=()=>{routeMark=null;setMark(false);showVehicles();};
 raptorTraction.onclick=switchRaptorMode;raptorDestination.onclick=openRaptorDestinations;raptorHeadlights.onclick=toggleRaptorLights;
 raptorRecover.onclick=()=>{
  if(!isRaptor())return;
  if(!raptorDrive.recover?.()){raptorSay('Pare a picape antes de recuperar.');return;}
  raptorMesh.render(raptorDrive.state);applyTractorCamera(.016,true);refreshRaptorRoute();save();
  raptorSay('Raptor no último ponto seguro.');
 };
 bindRaptorHold(raptorHandbrake,'handbrake');
 el('raptorYardAccess').onclick=showRaptorSheet;
 largeHitch.onclick=applyLargeHitch;largeWork.onclick=applyLargeWork;yardGuide.onclick=()=>showToolsYard(isCompact()?compactYard:largeYard);
 truckLoad.onclick=()=>truckAction('load');truckDrop.onclick=()=>truckAction('drop');truckRoute.onclick=switchTruckRoute;truckItem.onclick=()=>{if(isTruck()&&haul.nextGood())syncTruckCab();};
 el('inventory').onclick=el('linkStock').onclick=()=>{setMark(false);if(isCampaign)campaignStock();else trialBag();};
 el('linkFields').onclick=()=>{if(isCampaign)campaignFields();else showSandboxFields();};
 el('trialAccess').onclick=()=>{if(nearTrialFocus())showTrial(trialFocus.kind);};
 el('companies').onclick=el('linkTrade').onclick=()=>{
  if(isCampaign){showPanel('Comércio');lines('Vá pessoalmente até cada estabelecimento.');panelBody.append(button('Mercado Agrícola · vender e missões',()=>campNear(campSites.market)?campaignMarket():campaignLocate('market')),button('Concessionária SET7 · comprar veículos',()=>campNear(campSites.shop)?campaignShop():campaignLocate('shop')),button('Moenda e prensa',()=>campNear(campSites.mill)?campaignMill():campaignLocate('mill')));return;}
  setMark(false);inspectId=null;showPanel('Comércio');
  lines('Dois balcões independentes para testar trocas de materiais e vendas agrícolas.');
  const rows=document.createElement('div');rows.className='rows';panelBody.append(rows);
  const guide=button('Como conseguir a primeira moenda',beginTrial);guide.className='helper-primary';rows.append(guide);
  for(const p of trialStops)rows.append(button('Localizar '+p.title,()=>locateTrial(p.kind)));

 };
 window.addEventListener('resize',()=>{
  walkingTouch.reset();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
  if(tractorCam)applyTractorCamera(.016,true);if(planeView){resetFlightTouch();applyPlaneCamera(.016,true);}
 });
}

function coopAccept(state){
 coopClock=state.clock;
 if(coopState?.revision!==state.revision){
  const next=createAgriculture(world);next.load(state.farm);
  farm=next;starterId=next.list()[0].id;
 }
 const phase=farm.stage(farm.get(starterId));
 if(coopState?.revision!==state.revision||coopState.phase!==phase)refresh();
 coopState={...state,phase};
 coopPeer.set(state.peer);
 if(state.note){coopNote=state.note;coopNoteUntil=last+1700;}
}
function coopEnter(code,state){
 coopRoom=code;coopAccept(state);
 const p=farm.get(starterId),x=p.x+(state.slot===1?1:p.width-2),z=p.z+p.depth;
 const start=canWalk(x,z)?{x,z}:map.spawn;
 startWalk({...start,yaw:0,pitch:-.29});
 uiText(el('operationTitle'),'Cooperativo · Jogador '+state.slot);
 el('inspectWalk').hidden=true;el('coopInvite').hidden=false;el('handTool').hidden=false;
 uiText(el('exit'),'Sair da sala');coopNext=0;if(state.slot===1)coopInvite();
}
function coopInvite(){
 if(!coopRoom)return;
 showPanel('Convide o segundo jogador');
 lines('Envie o link a quem já tem acesso ao FABRIK Agro. A sala tem duas vagas e dura 24 horas.');
 const invite=new URL(location.href);invite.hash=coopRoom;
 const input=document.createElement('input');
 input.type='text';input.readOnly=true;input.value=invite.href;input.setAttribute('aria-label','Link da sala');
 input.style.cssText='width:100%;min-height:44px;font-size:16px';
 panelBody.append(input,button('Copiar link',async()=>{
  try{await navigator.clipboard.writeText(invite.href);lines('Link copiado.');}
  catch{input.focus();input.select();}
 }),button('Voltar ao campo',closePanel));
}
function coopConfirmExit(){
 showPanel('Sair da sala?');
 lines('O campo compartilhado fica na sala até o fim das 24 horas. Guarde o link se quiser voltar.');
 panelBody.append(button('Continuar jogando',closePanel),button('Voltar ao Sandbox',()=>{location.href='./?v=01126';}));
}
function coopTarget(){
 if(!walk)return null;
 const x=Math.round(walk.x),z=Math.round(walk.z);
 const paths=[{x:Math.round(walk.x+Math.sin(walk.yaw)*.75),z:Math.round(walk.z-Math.cos(walk.yaw)*.75)},{x,z}];
 const p=farm.get(starterId),job=handJob(farm,p),before={plow:'0',seed:'1',harvest:'2'}[job];
 const candidates=paths.filter(q=>farm.at(q.x,q.z)?.id===starterId&&Math.hypot(q.x-walk.x,q.z-walk.z)<=1.35);
 return candidates.find(q=>p.cover[(q.z-p.z)*p.width+q.x-p.x]===before)??candidates[0]??null;
}
async function coopSend(op,payload={}){
 if(coopBusy||!coopRoom||!walk)return;
 coopBusy=true;
 try{coopAccept(await coopRequest(op,{code:coopRoom,pose:walk,...payload}));}
 catch(e){coopNote=e.status===404?'A sala expirou. Saia e crie outra.':e.status===403?e.message:'Sem conexão. Reconectando…';coopNoteUntil=last+1600;}
 finally{coopBusy=false;coopNext=last+260;}
}
function coopWork(){
 const q=coopTarget();
 if(!q){coopNote='Vá até o campo de trigo para usar a ferramenta.';coopNoteUntil=last+1800;return;}
 if(!coopBusy){coopToolMotion=.24;coopSend('work',q);}
}
function coopTick(now,dt){
 if(!coopRoom||!walk)return;
 if(!document.hidden&&now>=coopNext&&!coopBusy)coopSend('sync');
 coopPeer.step(dt);
 const p=farm.get(starterId),job=handJob(farm,p),c=farm.coverage(p),q=coopTarget();
 const label={plow:'Arar',seed:'Semear trigo',harvest:'Colher trigo'}[job];
 preview.visible=!!q&&!!label&&!panel.open;
 if(q)preview.position.set(q.x,.026,q.z);
 const tool=el('handTool');tool.disabled=!q||!label;
 uiText(tool,label??'Aguardando trigo');
 coopToolMotion=Math.max(0,coopToolMotion-dt);handTools.use(job,Math.sin(coopToolMotion/.24*Math.PI));
 const phase=job==='plow'?(p.area-c.raw)+'/'+p.area+' arados':job==='seed'?c.seeded+'/'+p.area+' semeados':
  job==='harvest'?c.seeded+' quadrados para colher':'Pronto em '+farm.secondsLeft(p)+' s';
 uiText(el('operationInfo'),(coopState.peer?'Dupla conectada':'Aguardando parceiro')+' · '+(now<coopNoteUntil?coopNote:phase+' · Estoque da dupla: '+farm.bagged()));
}

function drawFrame(now,dt){
 drawTowCable();if(towing.cable&&towBlocked)uiText(el('operationInfo'),'Cabo esticado · carga bloqueada. Solte ou mude de direção.');
 if(campArrival!=='cinematic'){
  const sky=weather.tick(dt,quietWeather);
  if(now-snowDateCheck>=5000){snowDateCheck=now;snowActive=isSandbox&&christmasSnow();}
  weatherView.update(dt,seasonalSky(sky,snowActive),camera);
  if(snowView)setSeasonalSnowCover(snowView.update(dt,snowActive,camera,{economy:perfMode==='economy',reduced:quietWeather}));
 }
 if(mode!=='map'&&mode!=='walk'&&now<exitNoticeUntil)uiText(el('operationInfo'),exitNotice);
 updateVegetationWind(now*.001,true,1);
 camera.updateMatrixWorld();if(isCampaign)updateCareerGuide();updateBoardButton();vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
 if(campArrival==='cinematic')focus.set(campHome.x,0,campHome.z);
 else if(planeView)focus.set(planeState.x,0,planeState.z);
 else if(walk||tractorCam?.first)focus.copy(camera.position);
 else if(tractorCam){const p=tractorState();focus.set(p.x,0,p.z);}
 else focus.copy(orbit.target);
 holidayVisual?.update(dt,focus);
 env.update(walk||tractorCam?.first?0:camera.position.distanceTo(focus),marking?'farm':'inspect',focus,frustum,camera,{dt,night:0,settings,pixels:innerHeight});
 logisticsView?.update(Math.min(1,timeCarry/.4),dt);renderer.render(scene,camera);requestAnimationFrame(loop);
}
function loop(now){
 if(restarting)return;
 if(document.hidden){last=0;perfGate.reset();requestAnimationFrame(loop);return;}
 if(!perfGate.accept(now,AGRO_PERFORMANCE[perfMode].fps)){requestAnimationFrame(loop);return;}
 const elapsed=last?(now-last)*.001:0,dt=Math.min(.055,elapsed);last=now;
 if(isCoop){
  if(walk&&!panel.open)moveWalk(dt,new Set(keys.values()));
  coopTick(now,dt);drawFrame(now,dt);return;
 }
 // While the film is on screen, only update the scene and renderer; no farm ticks or control polling.
 if(campArrival==='cinematic'){
  if(!document.hidden)updateArrival(Math.max(0,Math.min(.11,elapsed)));
  drawFrame(now,dt);return;
 }
 if(noticeUntil&&now>=noticeUntil)hideNotice();
 if(campHomeVisual){const p=walk&&worldPoint(campHome,walk.x,walk.z);campHomeVisual.userData.moveDoor(!!p&&(insideHouse(campHome,walk.x,walk.z)||Math.hypot(p.x-doorCenter.x,p.z-doorCenter.z)<1.95),dt);}
 el('trialAccess').hidden=!(nearTrialFocus()&&!panel.open);
 const showTruckYard=!isCampaign&&raptorYard&&mode==='map'&&!panel.open&&!marking&&Math.hypot(orbit.target.x-raptorYard.x,orbit.target.z-raptorYard.z)<2.4;
 el('raptorYardAccess').hidden=!showTruckYard;
 const dirs=new Set(keys.values());
 compactTipTime=Math.max(0,compactTipTime-dt);
 const groundKind=machineGround&&(aux?.id??(tractorDrive?'tractor':null));
 const groundPose=groundKind?(aux?.pose??tractorDrive?.pose):null;
 const groundBefore=groundPose?{x:groundPose.x,z:groundPose.z,yaw:groundPose.yaw}:null;
 if(!panel.open){if(isRaptor())moveRaptor(Math.min(.09,elapsed),dirs);else if(isCompact())moveCompact(dt,dirs);else if(planeView)updatePlane(dt);else if(walk)moveWalk(dt,dirs);else if(tractorDrive||aux)moveTractor(dt,dirs);else if(drive)moveDrive(dt,dirs);else if(!isTruck())orbit.update();}
 if(machineGround&&groundKind!=='meca')machineGround.sweep(groundKind,groundBefore,groundKind?(aux?.pose??tractorDrive?.pose):null);
 if(isTruck()||haul?.active){if(fleetDamage?.broken('truck'))haul.pause();else stepTruck(dt,dirs);}
 const mover=tractorDrive?.pose,loadVelocity=mover?{x:Math.sin(mover.yaw)*mover.speed,z:Math.cos(mover.yaw)*mover.speed}:undefined;
 const digger=campAux.excavator?.visual,armVelocity=aux?.id==='excavator'?excMotion:undefined;
 const retro=campAux.backhoe?.visual,retroLoads=retro?[[retro.frontFrame,earth.backhoeFront],[retro.rearFrame,earth.backhoeRear]]:[];
 earth.tick(dt,earth.mounted?tractor.bucketFrame:null,loadVelocity,digger?.bucketFrame,armVelocity,retroLoads);
 refreshEarth(dt);demolition?.update(dt);fleetDamage?.update(dt);
 granules.update(earth.held,earth.loose,earth.mounted?tractor.bucketFrame:null,earth.excavator,digger?.bucketFrame,retroLoads);
 if((helpers.activeId!==null||helpers.itineraryRunning)&&!drive&&!tractorDrive){if(garage?.stored('tractor')||garage?.stored('combine')||fleetDamage?.broken('tractor')||fleetDamage?.broken('combine'))pauseHelpers();else stepHelpers(dt);}
 timeCarry+=dt;auto+=dt;
 if(timeCarry>=.4){
  timeCarry-=.4;world.advance();logistics?.step();irrigation?.tick(farm,world.getClock());if(millTrial.update()){millRunning=false;save();}if(farm.updateClock()||helperDirty||planeChanged||compactDirty){refresh();helperDirty=false;planeChanged=0;compactDirty=false;}tickShopOrders();if(buildMissing&&wallet().state().cash>=buildMissing)drawLogisticsDraft();syncOrderButton();syncFieldStatus();
 }
 if(auto>=8){auto=0;syncFleetDamage();save();}
 if(millRunning)millView?.spin(dt);
 if(isCampaign&&campCrank){
  if(!panel.open||!panel.dataset.campMill||!campNear(campSites.mill)){campCrank=0;campBatch=null;}
  else{
   if(campBatch==='canola')campPress?.spin(dt);else millView?.spin(dt);
   campCrank=Math.max(0,campCrank-dt);
   if(!campCrank){
    const crop=campBatch;campBatch=null;
    const amount=campaign.process(farm,crop);
    if(amount)save();
    campaignMill(amount?amount+' un. de '+CAMP_CHAINS[crop].name.toLowerCase()+' no saco.':'Sem insumos para processar.');
   }
  }
 }
 raptorDirt?.step(dt);drawFrame(now,dt);
}
async function boot(){
 const response=await fetch('./mapa-fabrik.json?v=001');if(!response.ok)throw Error('Mapa indisponível.');
 map=await response.json();const saveData=loadProgress();world=createAgroWorld(map,saveData?.clock??0);
 if(!isCoop&&validGarage(world,saveData?.garage?.site)){garageSite=saveData.garage.site;garageTransit=saveData.garage.transit===true;garageDestroyed=isSandbox&&saveData?.demolition?.some?.(r=>r?.[0]==='garagem:agro'&&r?.[1]>0&&Array.isArray(r?.[2]));}
 if(isCoop)world.getClock=()=>coopClock;
 const wetBed=isSandbox?createSandboxBed(world):null;
 const oldCourse=isSandbox?savedCourse(world,saveData?.course):null;
 const oldRocks=isSandbox&&Array.isArray(saveData?.sandboxRocks)?saveData.sandboxRocks.filter(r=>r&&[r.x,r.z,r.r,r.h].every(Number.isFinite)&&r.r>0&&r.r<=2&&r.h>=0&&r.h<=1).slice(0,8):null;
 if(oldCourse||oldRocks)sandboxCourseGround=createCourseGround(world,oldCourse,oldRocks??[]);
 const sandboxBed=isSandbox?(x,z)=>wetBed(x,z)+sandboxCourseGround(x,z):null;
 earth=createGranularEarth(world,saveLocked?null:saveData?.earth,worksBlocked,(x,z)=>isWaterMap||inRiverTrial(riverTrial?.site,x,z),{baseHeight:sandboxBed??(()=>0),editableBed:isSandbox,sandbox:isSandbox,fineTerrain:isSandbox,onCoverClear:(x,z)=>env?.refreshAgriculture({x,z,width:1,depth:1}),onChange:(x,z)=>{
  if(!isSandbox)return;
  const cell={x,z,width:1,depth:1};
  sandboxSurfaces?.clearRect(cell);sandboxRoads?.clearRect(cell);
  if(onAirstrip(airstrip,x,z)){runwayRemoved=true;if(planeMesh)planeMesh.runway.visible=false;}
  if(farm?.disturb(x,z))compactDirty=true;
 }});
 scene=new T.Scene();granules=makeGranularView(scene,MAX_GRAINS);scene.background=new T.Color(0xa5bfcc);scene.fog=new T.FogExp2(0xa5bfcc,.0065);
 camera=new T.PerspectiveCamera(47,innerWidth/innerHeight,.05,650);
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:mobileDisplay?'low-power':'high-performance'});
 applyPerformance();renderer.outputColorSpace=T.SRGBColorSpace;
 el('view').append(renderer.domElement);orbit=new OrbitControls(camera,renderer.domElement);
 orbit.minPolarAngle=.09;orbit.maxPolarAngle=1.33;orbit.minDistance=3;orbit.maxDistance=190;orbit.enableDamping=false;
 orbit.touches.ONE=T.TOUCH.PAN;orbit.touches.TWO=T.TOUCH.DOLLY_PAN;orbit.mouseButtons.LEFT=T.MOUSE.PAN;
 const ambient=new T.HemisphereLight(0xf7f6e2,0x6d7758,2.5);scene.add(ambient);
 const sun=new T.DirectionalLight(0xffead1,2.3);sun.position.set(-66,108,-24);scene.add(sun);
 weather=createWeather(saveLocked?null:saveData?.weather);
 weatherView=createWeatherView(scene,sun,ambient,(x,y,z)=>!!(campHome&&y<3&&insideHouse(campHome,x,z)));
 if(isSandbox){snowView=createSnowView(scene);snowActive=christmasSnow();setSeasonalSnowCover(snowActive?.32:0);}else setSeasonalSnowCover(0);
 const floor=new T.Mesh(new T.PlaneGeometry(192,192),new T.MeshBasicMaterial()),grid=new T.GridHelper(192,192);
 floor.rotation.x=-Math.PI/2;grid.position.set(95.5,.014,95.5);scene.add(floor,grid);
 preview=new T.Mesh(new T.BoxGeometry(1,.014,1),new T.MeshBasicMaterial({transparent:true,opacity:.35,color:0x99d57f}));scene.add(preview);preview.visible=false;
 if(isSandbox){fleetDamage=createSandboxFleet(saveLocked?null:saveData?.fleetDamage,scene,earth.height);runwayRemoved=saveData?.runwayRemoved===true;sandboxSurfaces=createSandboxSurfaces(world,saveLocked?null:saveData?.roadsRemoved);demolition=createSandboxDemolition(world,scene,earth.height,saveLocked?null:saveData?.demolition);machineGround=createMachineGround(world,e=>{
  const free=p=>!sandboxTrees?.blocks(p.x,p.z,.32,env.treePresent)&&(sandboxRoads?.strength(p.x,p.z)??0)<.5&&!sandboxSurfaces?.roadAt(p.x,p.z);
  const a=earth.resolution>1?e.fineSource:e.source,b=earth.resolution>1?e.fineDestination:e.destination;return free(a)&&free(b)&&earth.pressure(a,b,e.units);
 });sandboxTrees=createSandboxTrees(world,saveLocked?null:saveData?.fallenTrees,earth.height,saveLocked?null:saveData?.removedTrees);sandboxRoads=createSandboxRoads(world,saveLocked?null:saveData?.roadsBuilt);sandboxRoads.markAll();}
 if(isSandbox)heavyGround=makeHeavyGround(earth.height,(x,z,r)=>[...sandboxTrees.wheelObstacles(x,z,r),...(env?.movedStoneObstacles(x,z,r)??[])],(x,z,r)=>demolition.rubbleObstacles(x,z,r));
 env=createEnvironment(scene,floor,grid,{movedStones:saveLocked?[]:saveData?.movedStones,sandboxBed,sandboxTrees,demolition,fineTerrain:isSandbox,treeHeight:earth.height,coverCleared:earth.vegetationCleared,onTreesExpired:ids=>{if(towing.cable?.target.id.startsWith('log:')&&ids.includes(Number(towing.cable.target.id.slice(4))))releaseTow();save();},sandboxRoadPaint:isSandbox?(x,z)=>Math.max(sandboxRoads.paint(x,z),sandboxSurfaces.paint(x,z),circuitAt(raptorCircuit,x,z).track&&!earth.hasGround(x,z)? .78:0):null,footprintClears:structureCovers,agricultureClears:(w,i)=>{
  if(farm?.contains(i)||logistics?.exists(i))return true;
  const {x,z}=w.coords(i);if(garageSite&&!garageDestroyed&&garageContains(garageSite,x,z))return true;
  if(sandboxRoads?.strength(x,z)>.12)return true;
  if(isSandbox&&x>=map.starter.x&&x<map.starter.x+map.starter.width&&z>=map.starter.z&&z<map.starter.z+map.starter.depth)return true;
  if(campHome){const p=worldPoint(campHome,x,z);if(p.x>=-5&&p.x<=2&&p.z>=-2&&p.z<=4)return true;}
  if((!isSandbox&&earth.hasGround(x,z))||earth.stand&&Math.abs(x-earth.stand.x)<2&&z>=earth.stand.z-3&&z<=earth.stand.z+4)return true;if(circuitAt(raptorCircuit,x,z).track)return true;
  if((compactYard&&Math.abs(x-compactYard.x)<3&&Math.abs(z-compactYard.z)<3)||(largeYard&&Math.abs(x-largeYard.x)<3&&Math.abs(z-largeYard.z)<3)||(raptorYard&&Math.hypot(x-raptorYard.x,z-raptorYard.z)<3.2)||raptorTrail?.rocks.some(r=>Math.hypot(r.x-x,r.z-z)<r.r+.55))return true;
  if(onAirstrip(airstrip,x,z))return true;
  const d=drive?.dock??helperDock??parkedManual?.dock;if(!d?.external)return false;
  return x>=d.x&&x<d.x+d.width&&z>=d.z&&z<d.z+d.depth;
 }});
 env.configure(settings);env.sync(world);demolition?.restoreOrphans();
 mudPatches=placeRoadMud(world,map.spawn);
 sandboxSurfaces?.restore();sandboxSurfaces?.markAll();
 if(isSandbox){clearAlteredMud();for(const p of mudPatches)sandboxMudVisuals.set(p.id,addRoadMud(scene,[p]));}
 else addRoadMud(scene,mudPatches);
 truckTraction=createMudTraction(mudPatches,'truck');
 farm=createAgriculture(world,{freeform:isSandbox,yieldQuarter:isWaterMap?(p,j)=>irrigation?.yieldQuarter(p,j)??4:null,protectedCell:(i,loading)=>{const {x,z}=world.coords(i);
 if(!isSandbox&&!loading&&garageAlive()&&garageContains(garageSite,x,z))return true;
 if(isSandbox)return !loading&&(env.agricultureBlocked(i,x,z)||world.agroSolids.has(i)||sandboxTrees.blocks(x,z,.36,env.treePresent)||(riverTrial?.depth(x,z)??0)>.055);
 return world.protectedCells.has(i)||(!loading&&((isCampaign&&campSites&&walkingVehicleBlocked(x,z))||(!isSandbox&&circuitAt(raptorCircuit,x,z).track)||(compactYard&&Math.hypot(x-compactYard.x,z-compactYard.z)<3.35)||(largeYard&&Math.hypot(x-largeYard.x,z-largeYard.z)<3.35)||(raptorYard&&Math.hypot(x-raptorYard.x,z-raptorYard.z)<2.7)||raptorTrail?.rocks.some(r=>Math.hypot(r.x-x,r.z-z)<r.r)||onAirstrip(airstrip,x,z)||(isSandbox&&sandboxTrees.blocks(x,z,.36,env.treePresent))||(isWaterMap?(riverTrial?.depth(x,z)??0)>.055:earth.hasGround(x,z))||(earth.stand&&Math.abs(x-earth.stand.x)<2&&z>=earth.stand.z-3&&z<=earth.stand.z+4)||world.agroBlockAt(i)||env.agricultureBlocked(i,x,z)));}});
 if(saveData)try{farm.load(saveData.farm);starterId=farm.get(saveData.starterId)?.id??farm.list()[0]?.id??0;}
 catch{saveLocked=true;}
 if(starterId===undefined){
  const made=farm.add(isCampaign?{...map.starter,width:4,depth:6}:map.starter);if(!made.ok)throw Error('Área inicial indisponível: '+made.reason);
  starterId=made.plot.id;env.refreshAgriculture(made.plot);
 }
 try{
  logistics=createAgroLogistics(world,i=>logisticsBlock(i)||true,saveLocked?null:saveData?.logistics);
  if([...logistics.owners.keys()].some(i=>farm.contains(i)||world.waterAt(i)||world.land[i]!=null||world.publicRoads.mask[i]||world.protectedCells.has(i))){
   for(const i of logistics.owners.keys())world.agroSolids.delete(i);
   throw Error('Construção logística incompatível com o território.');
  }
 }catch{saveLocked=true;logistics=createAgroLogistics(world,i=>logisticsBlock(i)||true);}
 logisticsView=createLogisticsVisual(scene,world,logistics,earth.height);
 for(const i of logistics.owners.keys()){const p=world.coords(i);env.refreshAgriculture({x:p.x-1,z:p.z-1,width:3,depth:3});}
 if(isSandbox&&!saveLocked)earth.settleTerrain(24000);
 if(isCoop){
  visual=createAgricultureVisual(scene);refresh(farm.get(starterId));
  document.body.dataset.coop='true';coopPeer=createCoopPeer(scene);
  scene.add(camera);handTools=makeHandTools(camera);
  goHome();bind();el('hud').hidden=true;hint.hidden=true;
  openCoopLobby({joined:coopEnter});document.body.dataset.ready='true';
  requestAnimationFrame(loop);return;
 }
 if(isCampaign)campaign=createCampaign(saveLocked?null:saveData?.campaign);
 millTrial=createMillTrial({clock:()=>world.getClock(),wheat:()=>farm.baggedCrops().wheat??0,takeWheat:n=>farm.takeBags('wheat',n)},saveLocked?null:saveData?.millTrial);
 flourContract=createFlourContract(saveLocked?null:saveData?.flourContract);
 shopOrders=createShopOrders({clock:()=>world.getClock(),price:goodPrice},saveLocked?null:saveData?.shopOrders);
 syncOrderButton();
 raptorDeal=createRaptorDeal(saveLocked?null:saveData?.raptorDeal);
 trialStops=isCampaign?[]:chooseTrialStops(world,world.agroTradeSites);
 haul=createHaul(heavyDriveWorld('truck'),{mill:truckMill,shop:truckShop,
  traction:truckTraction,
  depots:truckDepots,stock:truckStock,take:(n,k)=>(isCampaign?campaign:millTrial).takeProduct(k,n),allowAuto:()=>!flourContract.active,prefer:()=>shopOrders.active?.item,credit:(amount,manual,k)=>{
   const value=(isCampaign?campaign:millTrial).receiveTruckGoods(k,amount);
   if(value>0)recordShopOrder(k,amount);
   if(isCampaign)return value;
   if(value>0&&k==='flour'){flourContract.record(amount,manual);raptorDeal.record(amount,manual);syncOrderButton();}
   return value;
  }},saveLocked||!campOwned('truck')?null:saveData?.haul);
 if(!isCampaign&&haul.pose){truckMesh=createAgroTruck(scene,{item:()=>haul?.item});truckMesh.render(gradeTractor(haul.pose,'truck'),0,haul.cargo);}
 for(const stop of trialStops){stop.marker=addTrialMarker(scene,stop);}
 const ownedMill=millTrial.state().mill;
 if(ownedMill){
  if(farm.get(ownedMill.id)&&farm.check({x:ownedMill.x,z:ownedMill.z,width:1,depth:1},true).ok)displayMill(ownedMill);
  else millTrial.returnKit();
 }
 world.starterRect=map.starter;
 const savedRunway=saveLocked?null:saveData?.airstrip;
 const offLimits=(i,x,z)=>farm.contains(i)||sandboxRoads?.strength(x,z)>0||earth.hasGround(x,z)||world.agroBlockAt(i)||onAirstrip(savedRunway,x,z)||env.agricultureBlocked(i,x,z);
 raptorTrail=isCampaign?{rocks:[]}:raptorCourse(world,map.spawn,(i,x,z)=>!offLimits(i,x,z));
 if(oldRocks){raptorTrail.rocks=oldRocks;if(oldRocks.length)raptorTrail.rockEntry={x:oldRocks[0].x,z:oldRocks[0].z-3,yaw:0};}
 const savedPadA=saveData?.compactTools?.yard,savedPadB=saveData?.largeTools?.yard;
 const clearCircuit=(i,x,z)=>!offLimits(i,x,z)&&![savedPadA,savedPadB].some(p=>p&&Math.hypot(x-p.x,z-p.z)<4.1)&&
  !raptorTrail.rocks.some(r=>Math.hypot(r.x-x,r.z-z)<r.r+.85);
 raptorCircuit=isCampaign?null:oldCourse??findRaptorCircuit(world,map.spawn,clearCircuit);
 if(isSandbox){
  sandboxCourseGround=createCourseGround(world,raptorCircuit,raptorTrail.rocks);
  if(raptorCircuit){const b=courseBounds(raptorCircuit);env.updateEarthworks(b,earth.height);env.paintSandboxRoads(b);}
  for(const r of raptorTrail.rocks)env.updateEarthworks({x:Math.floor(r.x-r.r)-1,z:Math.floor(r.z-r.r)-1,width:Math.ceil(r.r*2)+3,depth:Math.ceil(r.r*2)+3},earth.height);
 }
 const originalSolid=(i)=>{
  if(world.agroSolids.has(i))return true;
  if(!campHome||i<0)return false;
  const {x,z}=world.coords(i);
  // Driving and walking differ: only the latter can use the house doorway.
  return houseBlocks(campHome,x,z,true);
 };
 baseAgroBlock=(i)=>{if(originalSolid(i))return true;if(isSandbox||!raptorCircuit||i<0)return false;const q=world.coords(i);return circuitAt(raptorCircuit,q.x,q.z).ramp;};
 world.agroBlockAt=isWaterMap?(i,x,z)=>{
  if(baseAgroBlock(i))return true;
  if(i>=0&&demolition){const p=world.coords(i);if(demolition.blocks(x??p.x,z??p.z,.17))return true;}
  if(i<0||!riverTrial||(!isSandbox&&world.publicRoads.mask[i]))return false;
  if(x===undefined||z===undefined){const p=world.coords(i);x=p.x;z=p.z;}
  return riverTrial.depth(x,z)>.43||!!sandboxTrees?.blocks(x,z,.19,env.treePresent);
 }:baseAgroBlock;
 const vehicleLand=(trees)=>raptorTerrain({...world,waterAt:isSandbox?()=>0:world.waterAt,agroBlockAt:originalSolid},isSandbox?[]:raptorTrail.rocks,mudPatches,(x,z)=>env.blocksCamera(x,z)||!!(trees&&sandboxTrees?.blocks(x,z,.22,env.treePresent)),isSandbox?null:raptorCircuit);
 const adjustLand=land=>({...land,...(isSandbox?{
  terrainResolution:earth.resolution,
  loopGate:(...a)=>raptorLoopGate(loopCourse(),...a),loopDeck:(...a)=>raptorLoopDeck(loopCourse(),...a)
 }:{}),sample(x,z){
  const s=land.sample(x,z);
  const depth=riverTrial?.depth(x,z)??0;
  const compacted=(sandboxRoads?.strength(x,z)??0)>=.5;
  return isSandbox||earth.hasGround(x,z)||depth>0||compacted?{...s,height:s.height+earth.height(x,z),depth:isSandbox?depth:Math.max(s.depth,depth),loose:!compacted||depth>0||s.rock>.08||s.mud>.12}:s;
 }});
 bikeLand=adjustLand(vehicleLand(true));
 raptorLand=isSandbox?adjustLand(vehicleLand(false)):bikeLand;
 // UTV uses the same terrain but settled logs are round physical colliders,
 // not impassable cell-sized pillars. Standing trunks get narrow hull-only cylinders.
 utvLand=adjustLand(vehicleLand(false));
 if(sandboxTrees){
  utvLand.wheelObstacles=(x,z,r)=>[...sandboxTrees.wheelObstacles(x,z,r,env.treePresent),...env.movedStoneObstacles(x,z,r)];
  utvLand.obstacleRevision=()=>sandboxTrees.revision+env.stoneRevision;utvLand.terrainRevision=()=>earth.revision;
  raptorLand.wheelObstacles=utvLand.wheelObstacles;raptorLand.obstacleRevision=utvLand.obstacleRevision;raptorLand.terrainRevision=utvLand.terrainRevision;
 }
 if(raptorCircuit){
  circuitVisual=addRaptorCircuit(scene,raptorCircuit,useRigidRaptor);
  if(isSandbox){
   const [soil,deck,curbA,curbB,arrows,...rest]=circuitVisual.children;
   soil.visible=false;arrows.visible=false;const stakes=rest.pop();stakes.visible=false;
   // Only the real supports block a tracked tractor. The loop's entire
   // projected bounding box is not an invisible wall.
   demolition.register({id:'circuito:loop',nodes:[deck,curbA,curbB,...rest],parts:structureParts(rest),resistance:2.8,onDestroy(){raptorTerrainRevision=-1;}});
  }
  const ext=[circuitToWorld(raptorCircuit,-5,-3),circuitToWorld(raptorCircuit,33,46)];
  env.refreshAgriculture({x:Math.min(ext[0].x,ext[1].x),z:Math.min(ext[0].z,ext[1].z),width:Math.abs(ext[1].x-ext[0].x)+2,depth:Math.abs(ext[1].z-ext[0].z)+2});
 }
 if(!isSandbox)addRaptorRocks(scene,raptorTrail.rocks);
 for(const r of raptorTrail.rocks)env.refreshAgriculture({x:r.x-2,z:r.z-2,width:4,depth:4});
 raptorYard=isCampaign?null:raptorDisplaySpot(world,trialStops.find(p=>p.kind==='shop'),(i,x,z)=>!offLimits(i,x,z));
 if(raptorYard){
  addRaptorYard(scene,raptorYard);
  env.refreshAgriculture({x:raptorYard.x-4,z:raptorYard.z-4,width:8,depth:8});
  const loaded=restoreRaptor(raptorDeal.owned&&!saveLocked?saveData?.raptor:null,raptorLand,raptorYard);
  raptorDrive=createRaptorDrive(bikeLand??raptorLand,loaded.pose,loaded.mode==='2H'?'2H':'4H');raptorMesh=createRangerRaptor(scene);
  raptorLights=raptorDeal.owned&&saveData?.raptor?.headlights===true;raptorDrive.state.headlights=raptorLights;raptorMesh.render(raptorDrive.state);
  raptorDirt=createRaptorDirt(scene,raptorLand);raptorRouteVisual=createRaptorRouteVisual(scene,raptorLand);
  const oldDestination=raptorDeal.owned&&!saveLocked?raptorGoal(saveData?.raptor?.destination):null;
  if(oldDestination){
   raptorNav={...oldDestination,route:[],progress:0,arrived:false};refreshRaptorRoute();
  }
  setRaptorScreen();
 }
 compactHaul=createCompactHaul(heavyDriveWorld('compact'),saveLocked?null:saveData?.compact);
 if(compactHaul.pose){compactMesh=createCompactRig(scene);drawCompact(.04);}
 millRunning=millTrial.state().grindAt!==null;
 const runwayFree=i=>!farm.contains(i)&&!world.agroBlockAt(i);
 if(!isCampaign&&!saveLocked&&(isSandbox&&validSavedRunway(saveData?.airstrip)||airstripAvailable(world,saveData?.airstrip,runwayFree)))airstrip=saveData.airstrip;
 else if(!isCampaign)airstrip=findAirstrip(world,map.spawn,(i,x,z)=>runwayFree(i)&&!(raptorYard&&Math.hypot(x-raptorYard.x,z-raptorYard.z)<3.3)&&!raptorTrail.rocks.some(r=>Math.hypot(x-r.x,z-r.z)<r.r+.5));
 if(airstrip){
  env.refreshAgriculture(airstrip);planeMesh=createAgroPlane(scene,airstrip);
  planeState=restorePlane(saveLocked?null:saveData?.airplane,airstrip,world,clearPlaneGround,planeFloor);
  if(isSandbox){planeMesh.runway.visible=!runwayRemoved;planeMesh.runway.position.y=.045+planeFloor(airstrip.x+2,airstrip.z+2);}
  planeInvert=!saveLocked&&saveData?.planeInvert===true;planeMesh.render(planeState);
 }
 visual=createAgricultureVisual(scene,{height:isSandbox?earth.height:undefined});refresh();
 tractor=createAgroTractor(scene);
 const parked=saveData?.tractorPose;
 tractorPose=parked&&[parked.x,parked.z,parked.yaw].every(Number.isFinite)&&canTractor(parked.x,parked.z,parked.yaw)?parked:{...map.spawn,yaw:0};
 if(!canTractor(tractorPose.x,tractorPose.z,tractorPose.yaw)){
  for(const i of world.publicRoads.spine){
   const q=world.coords(i);if(Math.hypot(q.x-map.spawn.x,q.z-map.spawn.z)>8)continue;
   if(canTractor(q.x,q.z,0)){tractorPose={...q,yaw:0};break;}
  }
 }
 const clearToolsYard=(i,x,z)=>!offLimits(i,x,z)&&!onAirstrip(airstrip,x,z)&&!circuitAt(raptorCircuit,x,z).track&&
  !(raptorYard&&Math.hypot(x-raptorYard.x,z-raptorYard.z)<4)&&
  !raptorTrail.rocks.some(r=>Math.hypot(x-r.x,z-r.z)<r.r+1.2)&&
  ![compactHaul.pose,compactHaul.trailer,haul.pose,tractorPose].some(p=>p&&Math.hypot(p.x-x,p.z-z)<2.2);
 compactYard=(!saveLocked&&restoreImplementYard(world,saveData?.compactTools))||findImplementYard(world,map.spawn,clearToolsYard);
 largeYard=isCampaign?null:(!saveLocked&&restoreImplementYard(world,saveData?.largeTools))||findImplementYard(world,map.spawn,(i,x,z)=>clearToolsYard(i,x,z)&&!(compactYard&&Math.hypot(x-compactYard.x,z-compactYard.z)<5.35));
 compactRack=createFarmImplements(world,compactYard,saveLocked?null:saveData?.compactTools,compactHaul.pose,compactHaul.attached,
  {external:(x,z)=>largeRack?.ownOccupies(x,z)??false,disabled:id=>fleetDamage?.broken('small:'+id)});
 largeRack=createFarmImplements(world,largeYard,saveLocked?null:saveData?.largeTools,tractorPose,false,
  {hitchOffset:.88,halfWidth:.48,external:(x,z)=>compactRack.ownOccupies(x,z)||trailerOccupies(compactHaul.trailer,x,z,.1),disabled:id=>fleetDamage?.broken('big:'+id)});
 for(const yard of [compactYard,largeYard])if(yard)env.refreshAgriculture({x:yard.x-4,z:yard.z-4,width:8,depth:8});
 if(!isCampaign)earth.setStand(chooseLoaderStand(world,largeYard??map.spawn,(i,x,z)=>!worksBlocked(i,x,z)&&!earth.hasGround(x,z)&&Math.hypot(tractorPose.x-x,tractorPose.z-z)>2));
 if(earth.stand&&!isCampaign){
  const q=earth.stand;
  const pad=new T.Group();pad.name='Vaga do engate da pá';pad.position.set(q.x,.026,q.z);pad.rotation.y=q.yaw;scene.add(pad);
  const path=[[-.75,-1.05],[-.75,.72],[.75,.72],[.75,-1.05],[-.75,-1.05],[0,-1.05],[0,.24],[-.25,-.15],[0,.24],[.25,-.15]];
  const material=new T.LineBasicMaterial({color:0xffd153});
  pad.add(new T.Line(new T.BufferGeometry().setFromPoints(path.map(([x,z])=>new T.Vector3(x,0,z))),material));
  const post=new T.Mesh(new T.BoxGeometry(.10,.83,.10),new T.MeshStandardMaterial({color:0xeac255}));post.position.set(.86,.415,.62);pad.add(post);
  env.refreshAgriculture({x:q.x-2,z:q.z-3,width:5,depth:8});
 }
 tractor.setLoader(!isCampaign&&earth.mounted,isCampaign?null:earth.stand);tractor.configureLoader(saveLocked?null:saveData?.loaderPose);
 if(!isCampaign&&!isCoop)installRiverTrial(saveLocked?null:saveData?.irrigation);
 refreshEarth(0,true);
 compactTools=createFarmImplementModels(scene,compactYard);compactTools.render(compactRack,compactHaul.pose);
 if(isCampaign)campToolsVisible(campaign.state().tractor);
 largeTools=createFarmImplementModels(scene,largeYard,true);largeTools.render(largeRack,tractorPose);
 implementHelper=createImplementHelper({rack:largeRack,yard:largeYard,route:routeHelper,width:world.W,depth:world.H,
  update:m=>{tractorPose={x:m.x,z:m.z,yaw:m.yaw};},save});
 const old=saveData?.combinePark;
 if(old&&farm.get(old.id)&&[old.x,old.z,old.yaw].every(Number.isFinite)&&combineFieldSpace(farm.get(old.id),old.x,old.z,old.yaw,true))combinePark=old;
 helpers=createFarmHelpers(farm,{
  worldWidth:world.W,worldDepth:world.H,
  prepareImplement:largeYard?implementHelper.service:null, ...(largeYard?{tractorCut:kind=>largeRack.cutFor(kind)}:{}),
  getDock:p=>chooseFarmDock(p,r=>farm.check(r).ok),
  canDrive:(kind,p,x,z,yaw)=>{
   // Do not drive a machine through the chassis of the one standing by.
   const other=kind==='tractor'?(helperCombine&&combinePark?combinePark:null):tractorPose;
   if(other&&Math.hypot(x-other.x,z-other.z)<1.77)return false;
   return kind==='tractor'?canTractor(x,z,yaw)&&!largeRack.movementBlock({x,z,yaw}):combineFieldSpace(p,x,z,yaw,true);
  },
  parkCandidates:(kind,p,d)=>{
   const xs=[p.x-4,p.x+p.width+3],zs=[p.z-4,p.z+p.depth+3];
   const sites=xs.flatMap(x=>zs.map(z=>({x,z})));
   const score=q=>Math.hypot(q.x-d.centerX,q.z-d.centerZ);
   sites.sort((a,b)=>kind==='tractor'?score(b)-score(a):score(a)-score(b));
   return sites.flatMap(q=>[0,Math.PI*.5,Math.PI,-Math.PI*.5].map(yaw=>({...q,yaw})));
  },
  getPose:(kind,p,itinerary)=>{
   if(kind==='tractor')return tractorPose;
   if(combinePark&&(itinerary||combinePark.id===p.id))return combinePark;
   const init=fieldVehiclePose(p,true);
   if(init&&Math.hypot(init.x-tractorPose.x,init.z-tractorPose.z)>=1.77)return init;
   for(const [x,z] of [[p.x,p.z],[p.x+p.width-1,p.z],[p.x,p.z+p.depth-1]]){
    if(Math.hypot(x-tractorPose.x,z-tractorPose.z)<1.77)continue;
    for(const yaw of [0,Math.PI*.5,Math.PI,-Math.PI*.5])if(combineFieldSpace(p,x,z,yaw,true))return {x,z,yaw};
   }
   return init??{x:p.x,z:p.z,yaw:0};
  },
  setPose:(kind,{x,z,yaw},plot)=>{
   if(kind==='tractor')tractorPose={x,z,yaw};
   else combinePark={id:plot??helpers.activeId,x,z,yaw};
  }
 });
 if(!saveLocked&&!isCampaign){helpers.load(saveData?.helpers);helpers.loadSequence(saveData?.itinerary);}
 const manual=saveData?.lastManualCombine,pmanual=manual&&farm.get(manual.id);
 if(!isCampaign&&manual&&(pmanual||manual.id===0)&&[manual.x,manual.z,manual.yaw].every(Number.isFinite)&&!helpers.itineraryRunning&&helpers.activeId===null&&
    (pmanual?combineFieldSpace(pmanual,manual.x,manual.z,manual.yaw):canCombineCross(world,manual.x,manual.z,manual.yaw))){
  lastManualCombine=manual;
  const dock=pmanual?chooseFarmDock(pmanual,r=>farm.check(r).ok):null;
  parkedManual={visual:createAgroCombine(scene,dock),dock};
  parkedManual.visual.render({...gradeTractor(manual,'combine'),load:pmanual?pmanual.tank/harvestTankCapacity(pmanual):0});
  if(dock?.external)env.refreshAgriculture(dock);
 }
 if(combinePark&&helpers.itinerary()){
  helperCombine=createAgroCombine(scene);
  const p=farm.get(combinePark.id);
  helperCombine.render({...gradeTractor(combinePark,'combine'),load:p?p.tank/harvestTankCapacity(p):0});
 }
 tractor.render(gradeTractor(tractorPose));tractor.root.visible=campOwned('tractor');
 if(isCampaign){
  const field=farm.get(starterId);
  const priorSites=saveData?.campSites;
  const validSites=priorSites&&['mill','shop','market'].every(k=>{const q=priorSites[k];return q&&Number.isInteger(q.x)&&Number.isInteger(q.z)&&world.idx(q.x,q.z)>=0&&!farm.contains(world.idx(q.x,q.z));});
  campSites=validSites?priorSites:campaignSites(map.spawn,field??{...map.starter,width:4,depth:6},canWalk,(x,z)=>farm.check({x,z,width:1,depth:1}).ok&&
    !(compactYard&&Math.hypot(x-compactYard.x,z-compactYard.z)<4));
  if(!campSites)throw Error('Não foi possível posicionar os serviços da Campanha.');
  // Saves antigos com outras máquinas já passaram dessa fase.
  campTractorTaught=saveData?.tractorTaught===true||campaign.state().combine||Object.keys(campaign.state().fleet).length>0;
  campArrival=freshArrival(saveData,saveLocked);campKit=introKit(saveData?.introKit,campArrival);
  if(campArrival){
   const home=saveData?.campHome;
   campHome=home&&[home.x,home.z,home.yaw,home.c,home.s].every(Number.isFinite)&&world.idx(Math.round(home.x),Math.round(home.z))>=0&&Math.abs(home.c*home.c+home.s*home.s-1)<.001?home:chooseHome(map.spawn,(x,z)=>!!world.publicRoads.mask[world.idx(x,z)],
    (x,z)=>farm.check({x,z,width:1,depth:1}).ok&&[campSites.mill,campSites.shop,campSites.market].every(q=>Math.hypot(x-q.x,z-q.z)>2)&&
      !(compactYard&&Math.hypot(x-compactYard.x,z-compactYard.z)<3.4),canWalk);
   if(campHome){
    campHomeVisual=makeCampaignHome(scene,campHome);campHomeVisual.userData.setKit(campKit);
    campFilm=makeArrivalScene(scene,campHome);
    env.refreshAgriculture({x:campHome.x-8,z:campHome.z-8,width:17,depth:17});
    if(campArrival!=='cinematic')campFilm.park();
   }else campArrival=null;
  }
  let q=saveData?.walker;
  // Save antigo com o jogador onde hoje há barril, lareira ou pilar: sai para o ponto livre mais próximo.
  if(q&&campHome&&Number.isFinite(q.x)&&Number.isFinite(q.z)&&houseBlocks(campHome,q.x,q.z))near:for(let r=.1;r<=1.2;r+=.1)for(let i=0;i<16;i++){const x=q.x+r*Math.cos(i*Math.PI/8),z=q.z+r*Math.sin(i*Math.PI/8);if(canWalk(x,z)){q={...q,x,z};break near;}}
  campWalker=q&&[q.x,q.z,q.yaw,q.pitch].every(Number.isFinite)&&canWalk(q.x,q.z)?q:campArrival==='house'?campFilm.walkStart():{...map.spawn,yaw:0,pitch:-.32};
  scene.add(camera);handTools=makeHandTools(camera);
  campMarker=new T.Mesh(new T.OctahedronGeometry(.33),new T.MeshBasicMaterial({color:0xffdf79}));
  campMarker.name='Destino da Campanha';campMarker.visible=false;scene.add(campMarker);
  displayMill(campSites.mill);
  if(campaign.state().tractor)campPress=addCampaignPress(scene,campSites.mill);
  addCampaignCounter(scene,campSites.shop);world.agroSolids.add(world.idx(campSites.shop.x,campSites.shop.z));
  addTrialMarker(scene,{...campSites.mill,sign:'MOENDA MANUAL',kind:'mill'});
  addTrialMarker(scene,{...campSites.shop,sign:'CONCESSIONÁRIA SET7',kind:'shop'});
  addCampaignCounter(scene,campSites.market,"market");world.agroSolids.add(world.idx(campSites.market.x,campSites.market.z));
  addTrialMarker(scene,{...campSites.market,sign:'MERCADO AGRÍCOLA',kind:'shop'});
  if(!campaign.state().tractor){
   campDisplay=findCompactStart(world,null,campSites.shop,campTractorSpace);
   if(campDisplay){
    compactMesh??=createCompactRig(scene);
    compactMesh.render(gradeTractor(campDisplay,null),null);
    env.refreshAgriculture({x:campDisplay.x-1,z:campDisplay.z-1,width:3,depth:3});
   }
  }
  if(campaign.state().combine)placeCampaignCombine(field,saveLocked?null:saveData?.lastManualCombine);
  for(const p of [campSites.mill,campSites.shop,campSites.market])env.refreshAgriculture({x:p.x-1,z:p.z-1,width:3,depth:3});
  for(const id of Object.keys(CAMP_FLEET))if(campOwned(id))prepareCampaignVehicle(id,saveLocked?null:saveData);
  el('helpersMenu').hidden=true;el('mark').hidden=false;uiText(el('homePlotLabel'),'Meus campos');
  el('earthMenu').hidden=!campOwned('tractor');
  uiText(el('labVersion'),'LAB 0.1.126 · CARREIRA');uiText(el('gameModeName'),'AGRO');document.title='FABRIK Agro · Carreira';
 }
 if(isSandbox){scene.add(camera);handTools=makeHandTools(camera);}
 if(!isCampaign){
  const saved=saveLocked?null:saveData;
  parkAgroBike(map.spawn,saved?.fleetPos?.bike??saved?.labBike);
  for(const id of ['medium','tracked'])parkWideTractor(id,map.spawn,saved?.fleetPos?.[id]);
  parkGrader(map.spawn,saved?.fleetPos?.grader);
  parkExcavator(map.spawn,saved?.fleetPos?.excavator);
  if(isSandbox)parkBackhoe(map.spawn,saved?.fleetPos?.backhoe);
  if(!isCoop)parkUTV({x:map.spawn.x+23,z:map.spawn.z+17},saved?.fleetPos?.utv);
 }
 if(!isCoop)setupGarage(saveLocked?null:saveData?.garage);
 if(isSandbox)parkMeca(map.spawn,saveLocked?null:saveData?.fleetPos?.meca);
 if(isSandbox)setupHoliday(saveLocked?null:saveData?.holiday);
 const natural=new T.Group();natural.name='jazidas cenográficas';scene.add(natural);
 for(const d of world.deposits)if(!isSandbox&&d.k==='wood'){
  const branch=new T.Group();natural.add(branch);makeWoodDeposit(world,d,branch);
  woodGroups.push({branch,cells:d.cells.map(world.coords)});
 }
 if(isWaterMap)uiText(el('labVersion'),isSandbox?'LAB 0.1.126 · SANDBOX':'LAB 0.1.126 · RIOS E IRRIGAÇÃO');
 syncFleetDamage();goHome();bind();save();
 if(saveLocked)announce('Save anterior protegido. Esta sessão não substituirá os dados.',null,true);
 uiText(hint,saveLocked?'Save anterior protegido. Esta sessão não substituirá os dados.':isCampaign?'Comece em Meu objetivo: da enxada ao primeiro trator.':isSandbox?'Sandbox · Use enxada ou arado em terreno livre para criar campos sem demarcar.':isWaterMap?'Rios e irrigação · Abra Terraplanagem e leve a SET7 à margem que quiser.':defaultHint);
 if(campArrival==='cinematic'){
  orbit.enabled=false;el('hud').hidden=true;hint.hidden=true;
  el('arrivalScene').hidden=false;quickMenu.hidden=true;updateArrival(0);
 }else if(campArrival==='house'){
  startWalk();
 }else if(isCampaign&&!saveLocked){if(saveData?.campaign)startWalk();else campaignGuide(true);}
 document.body.dataset.ready='true';requestAnimationFrame(loop);
}
bindAgroFullscreen(document,el('fullscreen'));
boot().catch(e=>{console.error(e);uiText(hint,'Não foi possível abrir o FABRIK Agro. '+e.message);});
