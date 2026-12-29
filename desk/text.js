const T = {
  title: ['Tasks and notes', 'Tarefas e notas'], signin: ['Sign in with Google', 'Entrar com o Google'], signout: ['Sign out', 'Sair'],
  intro: ['Your CavyLife tasks and notes, from your own Google Drive. Sign in with the same account as on the phone.', 'As tuas tarefas e notas do CavyLife, a partir do teu Google Drive. Entra com a mesma conta do telemóvel.'],
  private: ['They go only between this browser and your Drive.', 'Passam só entre este browser e o teu Drive.'],
  blocked: ['Google sign-in did not load. An ad blocker or the network may be stopping accounts.google.com.', 'O início de sessão do Google não carregou. Um bloqueador de anúncios ou a rede pode estar a impedir accounts.google.com.'],
  notin: ['Sign-in did not finish. Try again.', 'O início de sessão não terminou. Tenta outra vez.'],
  nofile: ['Not turned on yet. In CavyLife on the phone, open Me, then Backup, and turn on Google Drive and "Tasks and notes on the PC". Then try again here in a minute.', 'Ainda não está ligado. No CavyLife do telemóvel, abre Eu, depois Cópia de segurança, e liga o Google Drive e "Tarefas e notas no PC". Tenta aqui outra vez dentro de um minuto.'],
  retry: ['Try again', 'Tentar outra vez'], loadbad: ['Could not read from Drive.', 'Não foi possível ler do Drive.'], loading: ['Loading…', 'A carregar…'],
  saving: ['Saving…', 'A guardar…'], waiting: ['Saved, waiting for the phone', 'Guardado, à espera do telemóvel'], synced: ['The phone has everything', 'O telemóvel tem tudo'],
  offline: ['Not saved: no connection. Trying again.', 'Por guardar: sem ligação. A tentar outra vez.'], expired: ['Sign in again to save and update', 'Entra outra vez para guardar e atualizar'], again: ['Continue', 'Continuar'],
  tasks: ['Tasks', 'Tarefas'], notes: ['Notes', 'Notas'], mine: ['My tasks', 'As minhas tarefas'], starred: ['Starred', 'Com estrela'], today: ['Today', 'Hoje'], tomorrow: ['Tomorrow', 'Amanhã'], yesterday: ['Yesterday', 'Ontem'], recent: ['Last changed', 'Últimas alteradas'],
  list: ['List', 'Lista'], newlist: ['New list', 'Nova lista'], listname: ['Name of the list', 'Nome da lista'], add: ['Add a task', 'Adicionar uma tarefa'], addsub: ['Add a subtask', 'Adicionar uma subtarefa'], addbtn: ['Add', 'Adicionar'],
  tick: ['Mark as done', 'Marcar como feita'], untick: ['Not done after all', 'Afinal não está feita'], star: ['Star', 'Estrela'], notasks: ['Nothing to do here. Add a task above.', 'Nada para fazer aqui. Adiciona uma tarefa em cima.'], done: ['Completed', 'Concluídas'],
  name: ['Task', 'Tarefa'], details: ['Details', 'Detalhes'], date: ['Date', 'Data'], time: ['Time', 'Hora'], subs: ['Subtasks', 'Subtarefas'], finish: ['Complete task', 'Concluir tarefa'], reopen: ['Bring back', 'Voltar a abrir'],
  repeats: ['Repeats. When you complete it, the next one appears after the phone updates.', 'Repete-se. Quando a concluíres, a próxima aparece depois de o telemóvel atualizar.'],
  del: ['Delete', 'Apagar'], delq: ['Delete this task and its subtasks?', 'Apagar esta tarefa e as subtarefas?'], cancel: ['Cancel', 'Cancelar'], close: ['Close', 'Fechar'], save: ['Save', 'Guardar'],
  search: ['Search notes', 'Procurar notas'], all: ['All notes', 'Todas as notas'], archive: ['Archive', 'Arquivo'], bin: ['Bin', 'Lixo'], newnote: ['New note', 'Nova nota'], checklist: ['New checklist', 'Nova lista a marcar'], nonotes: ['No notes here.', 'Não há notas aqui.'],
  ntitle: ['Title', 'Título'], ntext: ['Note', 'Nota'], item: ['Item', 'Item'], additem: ['Add an item', 'Adicionar um item'], colour: ['Colour', 'Cor'], labels: ['Labels', 'Etiquetas'],
  pin: ['Pin', 'Afixar'], unpin: ['Unpin', 'Desafixar'], toarchive: ['Archive', 'Arquivar'], unarchive: ['Take out of the archive', 'Tirar do arquivo'], tobin: ['Move to the bin', 'Mover para o lixo'], restore: ['Restore', 'Repor'], binned: ['In the bin for 30 days', 'No lixo durante 30 dias'],
  locked: ['Locked note', 'Nota bloqueada'], pinask: ['PIN for locked notes', 'PIN das notas bloqueadas'], openit: ['Open', 'Abrir'], pinbad: ['Wrong PIN', 'PIN errado'], pinwait: ['Too many tries. Wait a minute.', 'Demasiadas tentativas. Espera um minuto.'],
  nopin: ['To open locked notes here, set a PIN on the phone: Me, then Backup.', 'Para abrir aqui notas bloqueadas, define um PIN no telemóvel: Eu, depois Cópia de segurança.'],
  colours: ['None,Red,Orange,Yellow,Green,Teal,Blue,Purple,Pink', 'Nenhuma,Vermelho,Laranja,Amarelo,Verde,Turquesa,Azul,Roxo,Rosa'],
};
export let lang = navigator.language.startsWith('pt') ? 'pt' : 'en';
export function setLang(l) { lang = l === 'pt' ? 'pt' : 'en'; document.documentElement.lang = lang; }
export const t = (k) => T[k][lang === 'pt' ? 1 : 0];
