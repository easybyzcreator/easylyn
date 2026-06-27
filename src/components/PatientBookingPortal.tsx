import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, User, Phone, Clipboard, CheckCircle, ArrowRight, GraduationCap, Home, Mail, MapPin } from 'lucide-react';
import { syncService } from '../lib/syncService';

export default function PatientBookingPortal() {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('clinic_settings') || localStorage.getItem('neurolyn_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          clinicName: parsed.clinicName || 'EASYLYN',
          logoUrl: parsed.logoUrl || '',
          professionalName: parsed.professionalName || 'Dr(a). Neuropsicólogo(a)',
          registrationNumber: parsed.registrationNumber || '',
          signatureUrl: parsed.signatureUrl || '',
          clinicPresentation: parsed.clinicPresentation || 'Escolha a atividade, data e horário ideais para a sua consulta na clínica.',
          professionalPhotoUrl: parsed.professionalPhotoUrl || '',
          availableDays: parsed.availableDays || ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
          availableHours: parsed.availableHours || ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'],
          serviceDurations: parsed.serviceDurations || {
            'Sessão de Avaliação Neuropsicológica': 60,
            'Atendimento Psicoterapêutico': 50,
            'Retorno de Avaliação / Devolutiva': 50,
            'Consulta de Treino Cognitivo': 45
          },
          servicesList: parsed.servicesList || [
            { name: 'Sessão de Avaliação Neuropsicológica', duration: 60 },
            { name: 'Atendimento Psicoterapêutico', duration: 50 },
            { name: 'Retorno de Avaliação / Devolutiva', duration: 50 },
            { name: 'Consulta de Treino Cognitivo', duration: 45 }
          ],
          blockedHours: parsed.blockedHours || [],
          blockedDates: parsed.blockedDates || []
        };
      } catch (e) {
        console.error(e);
      }
    }
    return {
      clinicName: 'EASYLYN',
      logoUrl: '',
      professionalName: 'Dr(a). Neuropsicólogo(a)',
      registrationNumber: '',
      signatureUrl: '',
      clinicPresentation: 'Escolha a atividade, data e horário ideais para a sua consulta na clínica.',
      professionalPhotoUrl: '',
      availableDays: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
      availableHours: ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'],
      serviceDurations: {
        'Sessão de Avaliação Neuropsicológica': 60,
        'Atendimento Psicoterapêutico': 50,
        'Retorno de Avaliação / Devolutiva': 50,
        'Consulta de Treino Cognitivo': 45
      },
      servicesList: [
        { name: 'Sessão de Avaliação Neuropsicológica', duration: 60 },
        { name: 'Atendimento Psicoterapêutico', duration: 50 },
        { name: 'Retorno de Avaliação / Devolutiva', duration: 50 },
        { name: 'Consulta de Treino Cognitivo', duration: 45 }
      ],
      blockedHours: [],
      blockedDates: []
    };
  });

  const [patientName, setPatientName] = useState('');
  const [patientContact, setPatientContact] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [age, setAge] = useState('');
  const [schooling, setSchooling] = useState('Ensino Fundamental I - 1º Ano');
  const [schoolName, setSchoolName] = useState('');
  const [responsibleName, setResponsibleName] = useState('');
  const [responsibleEmail, setResponsibleEmail] = useState('');
  const [address, setAddress] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedService, setSelectedService] = useState('Sessão de Avaliação Neuropsicológica');
  const [notes, setNotes] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBooked, setIsBooked] = useState(false);
  const [error, setError] = useState('');

  // Format phone number to (XX) XXXXX-XXXX
  const formatPhoneNumber = (value: string) => {
    if (!value) return '';
    const phoneNumber = value.replace(/\D/g, '');
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 3) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 2)}) ${phoneNumber.slice(2)}`;
    }
    return `(${phoneNumber.slice(0, 2)}) ${phoneNumber.slice(2, 7)}-${phoneNumber.slice(7, 11)}`;
  };

  // Calculate age from DOB
  const calculateAge = (dobString: string) => {
    if (!dobString) return '';
    const today = new Date();
    const dob = new Date(dobString);
    let calculatedAge = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      calculatedAge--;
    }
    return calculatedAge >= 0 ? calculatedAge.toString() : '';
  };

  // Fetch settings from server on mount
  useEffect(() => {
    syncService.getSettings()
      .then(data => {
        if (data && data.clinicName) {
          setSettings(data);
          // If the loaded settings has a servicesList and the currently selectedService is not in it, update it
          const svcs = data.servicesList || [
            { name: 'Sessão de Avaliação Neuropsicológica', duration: 60 },
            { name: 'Atendimento Psicoterapêutico', duration: 50 },
            { name: 'Retorno de Avaliação / Devolutiva', duration: 50 },
            { name: 'Consulta de Treino Cognitivo', duration: 45 }
          ];
          if (svcs.length > 0 && !svcs.some((s: any) => s.name === selectedService)) {
            setSelectedService(svcs[0].name);
          }
        }
      })
      .catch(err => console.error('Error fetching settings in booking portal:', err));
  }, []);

  // Get weekday name from date
  const getWeekdayName = (dateStr: string) => {
    if (!dateStr) return '';
    const daysOfWeek = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const parts = dateStr.split('-');
    const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    return daysOfWeek[date.getDay()];
  };

  // Check if selected date is on an available day
  const isDateAvailable = (dateStr: string) => {
    if (!dateStr) return true;
    
    // Check blocked holiday dates
    if ((settings.blockedDates || []).includes(dateStr)) {
      return false;
    }

    const weekday = getWeekdayName(dateStr);
    return (settings.availableDays || []).includes(weekday);
  };

  // Available timeslots (filtered to exclude blocked lunch/breaks)
  const timeSlots = (settings.availableHours || [
    '08:00', '09:00', '10:00', '11:00', 
    '13:00', '14:00', '15:00', '16:00', '17:00'
  ]).filter(hour => !(settings.blockedHours || []).includes(hour));

  // Available services mapping
  const services = settings.servicesList || [
    { name: 'Sessão de Avaliação Neuropsicológica', duration: 60 },
    { name: 'Atendimento Psicoterapêutico', duration: 50 },
    { name: 'Retorno de Avaliação / Devolutiva', duration: 50 },
    { name: 'Consulta de Treino Cognitivo', duration: 45 }
  ];

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !patientContact || !selectedDate || !selectedTime || !selectedService) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const dateTimeString = `${selectedDate}T${selectedTime}:00`;
    const fallbackBooking = {
      id: 'book-' + Date.now(),
      patientName,
      patientContact,
      dateTime: dateTimeString,
      service: selectedService,
      notes,
      birthDate,
      age: age ? Number(age) : undefined,
      schooling,
      schoolName,
      responsibleName,
      responsibleEmail,
      address,
      createdAt: new Date().toISOString()
    };

    const handleSuccess = (booking: any) => {
      setIsBooked(true);
      setTimeout(() => {
        const formattedDate = selectedDate.split('-').reverse().join('/');
        const textMessage = `*${settings.clinicName || 'EASYLYN'} - Confirmação de Agendamento*\n\nOlá, *${patientName}*!\nSeu agendamento foi pré-registrado com sucesso no nosso sistema clínico.\n\n*Resumo do Agendamento:*\n💼 *Serviço:* ${selectedService}\n📅 *Data:* ${formattedDate} (${getWeekdayName(selectedDate)})\n🕒 *Horário:* ${selectedTime}\n📱 *Contato:* ${patientContact}\n\n_Por favor, clique em enviar para registrar sua confirmação via WhatsApp. Aguardamos sua consulta!_`;
        const cleanedPhone = patientContact.replace(/\D/g, '');
        const waPhone = cleanedPhone.length === 11 || cleanedPhone.length === 10 ? '55' + cleanedPhone : cleanedPhone;
        window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(textMessage)}`, '_blank');
      }, 1200);
    };

    try {
      setIsSubmitting(true);
      setError('');
      
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName,
          patientContact,
          dateTime: dateTimeString,
          service: selectedService,
          notes,
          birthDate,
          age: age ? Number(age) : undefined,
          schooling,
          schoolName,
          responsibleName,
          responsibleEmail,
          address
        })
      });

      if (res.ok) {
        const added = await res.json();
        await syncService.saveBooking(added);
        handleSuccess(added);
      } else {
        console.warn('Backend API not available, saving booking directly to Firebase Firestore');
        await syncService.saveBooking(fallbackBooking);
        handleSuccess(fallbackBooking);
      }
    } catch (err) {
      console.warn('Error booking, falling back to direct Firebase write:', err);
      await syncService.saveBooking(fallbackBooking);
      handleSuccess(fallbackBooking);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get tomorrow's date string for min date in picker
  const getTomorrowDateString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-800 font-sans">
      
      {/* Header */}
      <header className="py-5 px-6 bg-white border-b border-slate-100 shadow-xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-contain border border-slate-100 p-1 bg-white shadow-sm" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center font-display font-bold text-slate-950 text-lg shadow-sm">
                E
              </div>
            )}
            <div className="text-left">
              <div className="flex items-center space-x-2">
                <h1 className="font-display font-extrabold text-base leading-tight tracking-tight text-slate-900">EASYLYN</h1>
                {settings.clinicName && (
                  <>
                    <span className="text-slate-300">|</span>
                    <span className="text-xs font-bold text-slate-600 truncate max-w-[150px]">{settings.clinicName}</span>
                  </>
                )}
              </div>
              <span className="text-[9px] font-mono tracking-wider text-teal-600 uppercase font-bold">Portal de Agendamento</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {settings.professionalPhotoUrl && (
              <img src={settings.professionalPhotoUrl} alt="Profissional" className="w-8 h-8 rounded-full object-cover border-2 border-teal-500 shadow-sm" />
            )}
            <span className="text-xs font-mono bg-teal-50 text-teal-700 py-1 px-3 rounded-full font-bold">Online</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-10 px-4 max-w-xl mx-auto w-full flex flex-col justify-center">
        {isBooked ? (
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl text-center space-y-6 animate-fade-in">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle size={36} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">Agendamento Realizado!</h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Olá, <strong>{patientName}</strong>. Seu horário foi registrado com sucesso em nosso sistema clínico!
              </p>
            </div>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-left space-y-3.5 text-xs">
              <p className="border-b border-slate-200/50 pb-2 flex justify-between">
                <span className="text-slate-400">Serviço:</span>
                <strong className="text-slate-800">{selectedService}</strong>
              </p>
              <p className="border-b border-slate-200/50 pb-2 flex justify-between">
                <span className="text-slate-400">Data:</span>
                <strong className="text-slate-800">{new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR')}</strong>
              </p>
              <p className="border-b border-slate-200/50 pb-2 flex justify-between">
                <span className="text-slate-400">Horário:</span>
                <strong className="text-slate-800">{selectedTime}</strong>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-400">Contato:</span>
                <strong className="text-slate-800">{patientContact}</strong>
              </p>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => {
                  const formattedDate = selectedDate.split('-').reverse().join('/');
                  const textMessage = `*${settings.clinicName || 'EASYLYN'} - Confirmação de Agendamento*\n\nOlá, *${patientName}*!\nSeu agendamento foi pré-registrado com sucesso no nosso sistema clínico.\n\n*Resumo do Agendamento:*\n💼 *Serviço:* ${selectedService}\n📅 *Data:* ${formattedDate} (${getWeekdayName(selectedDate)})\n🕒 *Horário:* ${selectedTime}\n📱 *Contato:* ${patientContact}\n\n_Por favor, clique em enviar para registrar sua confirmação via WhatsApp. Aguardamos sua consulta!_`;
                  const cleanedPhone = patientContact.replace(/\D/g, '');
                  const waPhone = cleanedPhone.length === 11 || cleanedPhone.length === 10 ? '55' + cleanedPhone : cleanedPhone;
                  window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(textMessage)}`, '_blank');
                }}
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 transition text-white font-bold rounded-xl cursor-pointer text-xs shadow-md shadow-emerald-500/10 flex items-center justify-center space-x-2"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.451 5.403.002 9.799-4.382 9.802-9.77.001-2.61-1.01-5.063-2.848-6.903C16.39 2.09 13.934.07 11.33.07a9.78 9.78 0 0 0-9.793 9.782c-.001 1.517.4 2.993 1.161 4.298l-.101.163-1.014 3.704 3.799-.996.16.095zm10.93-7.877c-.29-.145-1.71-.845-1.975-.94-.266-.1-.46-.145-.656.145-.19.29-.74.94-.905 1.13-.166.19-.33.21-.62.065-.29-.145-1.228-.453-2.338-1.444-.864-.77-1.447-1.72-1.617-2.01-.17-.29-.018-.447.127-.59.13-.13.29-.338.435-.508.145-.17.193-.29.29-.485.1-.19.05-.356-.025-.5-.075-.145-.656-1.58-.9-2.17-.23-.55-.47-.47-.656-.48-.17-.01-.36-.01-.55-.01-.19 0-.5.07-.76.356-.26.29-1 .975-1 2.375s1.025 2.75 1.17 2.94c.145.19 2.01 3.07 4.87 4.31.68.295 1.21.47 1.62.6.68.216 1.3.186 1.79.113.55-.08 1.71-.7 1.95-1.375.24-.675.24-1.25.17-1.375-.07-.12-.26-.19-.55-.335z"/>
                </svg>
                <span>Enviar Resumo pelo WhatsApp</span>
              </button>

              <button
                onClick={() => {
                  setIsBooked(false);
                  setPatientName('');
                  setPatientContact('');
                  setBirthDate('');
                  setAge('');
                  setSchoolName('');
                  setResponsibleName('');
                  setResponsibleEmail('');
                  setAddress('');
                  setSelectedDate('');
                  setSelectedTime('');
                  setNotes('');
                }}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 transition text-slate-700 font-bold rounded-xl cursor-pointer text-xs flex items-center justify-center space-x-1.5"
              >
                <span>Agendar Novo Horário</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-xl space-y-6 animate-fade-in">
            {/* Professional Presentation Card */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50/70 p-4 rounded-2xl border border-slate-100 shadow-inner">
              {settings.professionalPhotoUrl ? (
                <img src={settings.professionalPhotoUrl} alt="Foto Profissional" className="w-14 h-14 rounded-full object-cover border-2 border-teal-500 shadow-sm shrink-0" />
              ) : (
                <div className="w-14 h-14 rounded-full bg-teal-50 flex items-center justify-center font-display font-bold text-teal-600 text-base shadow-sm shrink-0 border border-teal-100">
                  {settings.professionalName ? settings.professionalName.substring(0, 2).toUpperCase() : 'DR'}
                </div>
              )}
              <div className="text-center sm:text-left space-y-1 max-w-xs sm:max-w-md">
                <h4 className="font-display font-extrabold text-slate-900 text-xs">{settings.professionalName || 'Dr(a). Neuropsicólogo(a)'}</h4>
                <p className="text-[9px] font-mono font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full inline-block">
                  {settings.registrationNumber || 'CRP/CRM não informado'}
                </p>
                <p className="text-[10px] text-slate-500 leading-relaxed pt-1 italic">
                  "{settings.clinicPresentation}"
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <h2 className="text-xl font-display font-extrabold text-slate-900 tracking-tight">Agende seu Atendimento</h2>
              <p className="text-xs text-slate-500">Escolha a atividade, data e horário ideais para a sua consulta na clínica.</p>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 border border-red-200 p-3.5 rounded-xl text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs">
              
              <div className="space-y-4 pt-2">
                <div className="border-b border-slate-100 pb-1.5">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-2">Dados do Paciente</h3>
                </div>

                {/* Patient Name */}
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Nome Completo do Paciente *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-slate-400"><User size={14} /></span>
                    <input
                      type="text"
                      required
                      placeholder="Digite o nome de quem fará a consulta"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Birth Date */}
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Data de Nascimento</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-slate-400"><CalendarIcon size={14} /></span>
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => {
                          const dob = e.target.value;
                          setBirthDate(dob);
                          if (dob) {
                            setAge(calculateAge(dob));
                          }
                        }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Age */}
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Idade</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-slate-400"><User size={14} /></span>
                      <input
                        type="number"
                        placeholder="Calculada automaticamente"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Schooling Level */}
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Nível Escolar / Série</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-slate-400"><GraduationCap size={14} /></span>
                      <select
                        value={schooling}
                        onChange={(e) => setSchooling(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800 cursor-pointer"
                      >
                        <option>Educação Infantil</option>
                        <option>Ensino Fundamental I - 1º Ano</option>
                        <option>Ensino Fundamental I - 2º Ano</option>
                        <option>Ensino Fundamental I - 3º Ano</option>
                        <option>Ensino Fundamental I - 4º Ano</option>
                        <option>Ensino Fundamental I - 5º Ano</option>
                        <option>Ensino Fundamental II - 6º Ano</option>
                        <option>Ensino Fundamental II - 7º Ano</option>
                        <option>Ensino Fundamental II - 8º Ano</option>
                        <option>Ensino Fundamental II - 9º Ano</option>
                        <option>Ensino Médio</option>
                        <option>Superior Completo / Incompleto</option>
                      </select>
                    </div>
                  </div>

                  {/* School Name */}
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Nome da Escola / Instituição</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-slate-400"><Home size={14} /></span>
                      <input
                        type="text"
                        placeholder="Ex: Colégio Rui Barbosa"
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-b border-slate-100 pb-1.5 pt-2">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-2">Filiação e Responsável (Opcional)</h3>
                </div>

                {/* Responsible Name */}
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Nome do Responsável Legal</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-slate-400"><User size={14} /></span>
                    <input
                      type="text"
                      placeholder="Mãe, pai ou tutor legal"
                      value={responsibleName}
                      onChange={(e) => setResponsibleName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Responsible Email */}
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">E-mail do Responsável</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-slate-400"><Mail size={14} /></span>
                      <input
                        type="email"
                        placeholder="responsavel@email.com"
                        value={responsibleEmail}
                        onChange={(e) => setResponsibleEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Contact Phone (Patient Contact) */}
                  <div className="space-y-1">
                    <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Telefone / WhatsApp *</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-slate-400"><Phone size={14} /></span>
                      <input
                        type="text"
                        required
                        placeholder="Ex: (11) 99999-9999"
                        value={patientContact}
                        onChange={(e) => setPatientContact(formatPhoneNumber(e.target.value))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800"
                      />
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Endereço Residencial Completo</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-slate-400"><MapPin size={14} /></span>
                    <input
                      type="text"
                      placeholder="Rua, número, bairro, cidade - UF"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800"
                    />
                  </div>
                </div>

                <div className="border-b border-slate-100 pb-1.5 pt-2">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold border-l-2 border-teal-500 pl-2">Serviço e Agenda</h3>
                </div>
              </div>

              {/* Service Selection */}
              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Serviço de Atendimento</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-400"><Clipboard size={14} /></span>
                  <select
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800 cursor-pointer"
                  >
                    {services.map((srv) => {
                      return (
                        <option key={srv.name} value={srv.name}>
                          {srv.name} ({srv.duration} min)
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Date Selection */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Selecione a Data</label>
                  {selectedDate && (
                    <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      {getWeekdayName(selectedDate)}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-400"><CalendarIcon size={14} /></span>
                  <input
                    type="date"
                    required
                    min={getTomorrowDateString()}
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedTime(''); // Reset time selection on date change
                    }}
                    className={`w-full bg-slate-50 border rounded-xl py-3 pl-9 pr-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-xs text-slate-800 cursor-pointer ${
                      selectedDate && !isDateAvailable(selectedDate) ? 'border-red-300 ring-2 ring-red-500/10' : 'border-slate-200'
                    }`}
                  />
                </div>
                {selectedDate && !isDateAvailable(selectedDate) && (
                  <p className="text-[10px] text-red-500 font-semibold pt-1">
                    ⚠️ Atenção: A profissional não realiza atendimentos em {getWeekdayName(selectedDate)}s. Por favor, escolha outro dia da semana.
                  </p>
                )}
              </div>

              {/* Time Selection Slots */}
              <div className="space-y-1.5 pt-1">
                <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Selecione o Horário Disponível</label>
                {!selectedDate ? (
                  <p className="text-[10px] text-slate-400 italic">Por favor, selecione uma data primeiro para ver os horários.</p>
                ) : !isDateAvailable(selectedDate) ? (
                  <p className="text-[10px] text-red-400 italic">Sem horários disponíveis para o dia selecionado.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {timeSlots.map((time) => {
                      const isSelected = selectedTime === time;
                      return (
                        <button
                          type="button"
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className={`py-2.5 rounded-xl border text-center font-semibold transition cursor-pointer select-none text-xs flex items-center justify-center space-x-1 ${
                            isSelected 
                              ? 'bg-teal-500 border-teal-500 text-slate-950 font-bold shadow-sm' 
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Clock size={11} />
                          <span>{time}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-slate-400 font-mono font-bold uppercase block text-[10px] tracking-wide">Observações Adicionais (Opcional)</label>
                <textarea
                  placeholder="Se necessário, escreva observações adicionais, ex: queixas ou preferências do paciente..."
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 resize-none text-xs leading-relaxed text-slate-800"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !selectedTime || !isDateAvailable(selectedDate)}
                className="w-full py-3.5 bg-teal-500 hover:bg-teal-600 transition disabled:opacity-50 text-slate-950 font-bold rounded-xl mt-4 cursor-pointer text-xs shadow-md shadow-teal-500/10 flex items-center justify-center space-x-1.5"
              >
                <span>{isSubmitting ? 'Agendando...' : 'Confirmar Solicitação de Agendamento'}</span>
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Footer Branding requested by User */}
      <footer className="py-8 bg-white border-t border-slate-100 text-center space-y-2">
        <p className="text-[10px] text-slate-400 font-medium font-mono uppercase tracking-wider">Desenvolvido por</p>
        <a 
          href="https://www.easybyzcreator.com" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="inline-block hover:opacity-80 transition"
        >
          <img 
            src="https://i.ibb.co/SXKH2PRz/logoebc.png" 
            alt="logoebc" 
            border="0" 
            className="h-[153.6px] mx-auto object-contain"
          />
        </a>
      </footer>

    </div>
  );
}
