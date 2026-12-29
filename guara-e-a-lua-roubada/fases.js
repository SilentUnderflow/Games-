// As fases, desenhadas à mão em trechos. Cada trecho é [desenho, quantas linhas vão do chão para baixo].
// # chão   = plataforma fina   R pedra rachada (quebra com mergulho)   % parede falsa   t pedra que cai
// a b cristais que se alternam   ^ v espinhos   ~ água   w vento   M cogumelo-mola
// h/G j/J plataforma que vai para o lado (5 ou 8 blocos)   u/U y/Y plataforma que sobe (5 ou 8 blocos)
// c besouro   p ouriço   g sapo   m morcego   x flor que cospe   ! estalactite
// P início   K lampião (ponto de retorno)   F totem do final   o moeda   L caco da lua   H coração   i placa
globalThis.FASES = [
{nome:'Campo dos Ipês', ideia:'Correr e pular', mundo:0, musica:'cerrado',
 avisos:['Segure o pulo para ir mais alto. Um toque curto dá um pulinho.','Pule em cima dos besouros. Correndo, você salta mais longe.','No ar, aperte para baixo: o mergulho quebra pedra rachada.','Procure os três cacos da lua de cada fase. Alguns estão bem escondidos.'],
 trechos:[`
                  ooo
                 =====
   P   i      oo
              ##        c
############################`,`
                         L
           o             ==
          o o       ==
         o   o  ==
        o     o         i  c
#########    ####################`,[`
          ooo
    o
   ###    ===      c    o
  #####         i          c
########RR###################
########  ###################
######  ==            #######
######         o o o  #######
######        H   L   #######
#############################`,6],`
                      ooo
                     =====
        oo      ==
       ####
   ### ####          c   c
K  ### ####     ##
#############  ###############`,[`
                    oo
             ==     ==
        ==               ==
     o      oo g      o
  ####    ######    ####    c
  ####    ######    ####
#######~~~######~~~~#############`,2],[`
                 ###########
                 #         #
                 #  L ooo  #
     i           #         #
           ##    #####  ####
          ###    %          
   K     ####    %          
#########################  ###
#########################  ###`,2],`
           ooo
     oo
    ####  ====
  ######             F
#########   ##############`]},

{nome:'Rio das Tábuas', ideia:'Plataformas móveis', mundo:0, musica:'cerrado', fundo:3,
 avisos:['As tábuas vão e voltam. Espere a hora certa e pule.','Em cima de uma tábua fina, aperte para baixo para descer.'],
 trechos:[`
              oo
                    oo
       i     ##
  P      c   ##    h
###############~~~~~~~~~~~~`,`
         oooo
                     L
 ##             ==
 ##        c   
 ##  h                 g
####~~~~~~~~~##############`,[`
             ooo
            =====       o
    #               o       
    #      u       ====    oo
K   #  i              c   ####
###########~~~~###RR###########
##################  ###########
###########       ==###########
###########  ooo    ###########
###########   L     ###########
###############################`,5],`
           o o o        
      oo                 ##
                         ##
      j                  ##
###~~~~~~~~~~~~~~~~~~~#######`,`
  oo          L
              ==
 ====                 
        ==        oo
            ==              x
  y                ##     ####
###~~~~~~~~~~~~~~#############`,`
       ooo        ooo
                          
                                 ##
                                 ##
K   h         J                  ##
###~~~~~~~~~~~~~~~~~~~~~~~~~~#######`,`
        oo
             oo
            ====
  c   ##            c      F
#####~~~~~~###################`]},

{nome:'Vale dos Cogumelos', ideia:'Cogumelos que são molas', mundo:0, musica:'cerrado', acima:16,
 avisos:['Caia em cima do cogumelo para quicar bem alto.','Mergulhe no cogumelo e ele joga você mais longe ainda.','Ouriço tem espinho nas costas: pule por cima, não em cima.'],
 trechos:[`
              oo      
             ######
             ######
         o   ######
         o   ######     c
  P  i   M   ######
##########################`,`
               ooo
                     
        o     #####
        o     #####      o
        o     #####   p     i
     c  M     #####
################################`,[`
                  L ooo
                 ======
     
     
      
     
     
             o
             o  
     i       o
             M
K                             c
################################`],`
             o          o
             o          o    ##
             o          o    ##
                             ##
   ##        =          =    ##
   ##                        ##
   ##        M          M    ##
#####~~~~~~~###~~~~~~~~###~~~####`,[`
              ooo
             =====     
                       
       ==                    oo
                  g        ####
K   c      M          p    ####
####################RR###########
###############            ######
###############    ==      ######
###############  oo  oo  L ######
#################################`,5],`
     o         o         o
     o         o         o
                                ##
                                ##
     M         M         M      ##
     =         =         =      ##
##                              ##
##                              ##
##~~~~~~~~~~~~~~~~~~~~~~~~~~~~####`,`
                     L
         =====      ===
      
             g
      ==                     
   M         p               F
###########################################`]},

{nome:'Boca da Gruta', ideia:'Espinhos e pedras que caem', mundo:1, musica:'gruta', teta:1, acima:13,
 avisos:['Pedra com rachadura clara cai logo depois que você pisa.','Tem parede que não é parede. Encoste e veja.'],
 trechos:[`
#########################
#########            ####
#####                    
###              oo      
###             ====     
###P                    
###     i    ^^     ^^  c
#########################`,`
#######################
####           ########
              vvv      
     o o o             
              o  o     
    tttttt         c   
                       
##^^^^^^^^^############`,[`
############################
###################      ###
             #####        ##
         o   %%%%%  L oo  ##
    i   ###  ###############
       ####  ########       
K     #####                 
  p  ######        tttt   c
###################   ######
###################^^^######`,2],`
############################
######               #######
###                         
               oo           
     tt  tt  tt  tt  tt     
                            
###                     ####
###^^^^^^^^^^^^^^^^^^^^^####`,[`
##############################
                  ############
                      vvvv    
           ==                 
      ==        c        oo   
K  H        ^^        ^^    ^^
#########RR###################
#######      #################
####                 #########
####  ==    oo    o   ########
####        ^^    ^  L########
##############################`,6],`
###############################
#######                ########
           m                   
     tt         tt           
          ##          ##    tt 
          ##          ##       
###       ##          ##       
###^^^^^^^##^^^^^^^^^^##^^^^^^^`,`
###########################
########            #######
                      #####
  ==   L ooo          #####
        =====         #####
 c            ^^   F  #####
###########################`]},

{nome:'Salão dos Cristais', ideia:'Cristais que se alternam', mundo:1, musica:'gruta', acima:13,
 avisos:['Os cristais rosa e azul se revezam. Eles piscam antes de sumir.'],
 trechos:[`
##########################
######              ######
###                       
###            oo         
###P                      
###     i      aa  bb     
###                       
###########^^^^^^^^^^^^###`,`
############################
######                ######
             o              
            bb     L        
       aa        aaa        
                       bb   
  c                         
#####^^^^^^^^^^^^^^^^^^^^###`,`
##############################
####                      ####
          m                   
                       oo     
   ##   aaa  bbb  aaa  ##     
   ##                  ##     
K  ##                  ##   p 
#####^^^^^^^^^^^^^^^^^^#######`,[`
###########################
######   oo L      ########
######  ====           ####
####                       
####   b                   
       b   a               
         a                 
       b   a               
         bbb        x      
     a             ####    
 c  aa         M   ####    
###########################`],[`
##############################
###                       ####
             oo               
           a    b             
K       b          a          
     a                 b      
##                           #
##^^^^^^^^^^^^^^^^^^^^^^^^^^^#`],[`
#############################
######           ############
                    %%  L ###
         g          ## oo ###
       aaaaa   bbbb ##    ###
                    ########
##   bb               c     
##^^^^^^^^^^^^^^^^###########`],`
############################
#####             ##########
                   #########
     oo   oo       #########
     aa   bb       #########
                 F #########
###^^^^^^^^^^################`]},

{nome:'O Breu', ideia:'No escuro, com morcegos e estalactites', mundo:1, musica:'gruta', escuro:true, acima:13,
 avisos:['Aqui a luz é só a sua. Siga o brilho das moedas.','Se o teto tremer, saia de baixo.'],
 trechos:[`
#########################
#######           #######
###                      
###         o            
###P       ===      o    
###   i           ###    
###        ^^     ###  c 
#########################`,`
##############################
#####!####!####!####!#########
                              
  i                           
                              
        o    o    o           
                          p   
##############################`,[`
############################
###########         ########
     ###                    
     ###    m      m        
                         oo 
     ###   ==   ==   ==  ## 
     ###                 ## 
K    ######~~~~~~~~~~~~~### 
##RR########################
##  ########################
##==    oo  ################
##       L  ################
############################`,5],`
##############################
#####!#######!#####!##########
                              
                              
      oo      tttt     oo     
     ====    tttttt   ====    
  g                           
####~~~~~~~~~~~~~~~~~~~~~~####`,[`
##############################
#######             ##########
           m                  
                      m       
      ##                      
K   ####   h            ==    
########~~~~~~~~~~~~~~~~######
########~~~~~~~~~~~~~~~~######`,2],[`
#############################
#######        %      #######
               %  L     #####
        oo     ####          
       ====                  
   ==          x        !    
         M    ###            
   c          ###    p       
###############RR############
###########            ######
###########  ==        ######
###########      oo H  ######
#############################`,5],`
###############################
####!####!#####################
                           ####
                           ####
     ^^    tt  bbL aa      ####
     ##                 F  ####
#########~~~~~~~~~~~###########`]},

{nome:'Serra do Vento', ideia:'Correntes de vento', mundo:2, musica:'ceu', acima:17, fundo:4,
 avisos:['O vento carrega você para cima. Saia dele para o lado que quiser.','No vento não dá para mergulhar. Fora dele, dá.'],
 trechos:[`
                  oo      
                 ####     
             ww  ####     
             ww  ####     
          o  ww  ####     
             ww  ####     
  P   i      ww  ####   c 
##########################`,`
        ww          ww       
        ww    oo    ww       
        ww          ww    ###
        ww   ====   ww    ###
        ww          ww    ###
    x   ww          ww    ###
#######                   ###`,[`
                  L       
                 ====     
          ww              
          ww              
          ww  ww          
              ww          
     ww       ww          
     ww              ####
     ww   ==         ####
K    ww              #### 
####        ##       #####`],`
              ooo              
      g      =====       x     
    ====                ====   
                 ww            
   h             ww            
                 ww          ##
##               ww          ##`,[`
        vvvvvv      vvvv        
        ######      ####        
                                
         o  o        oo         
      ww    ww    ww    ww      
      ww    ww    ww    ww      
      ww    ww    ww    ww      
K i   ww    ww    ww    ww      
####                         ###`],[`
                                ##
     L oo                       ##
    ======                      ##
             ww            ww   ##
             ww       m    ww   ##
     ww      ww   tt       ww   ##
     ww           tt  tt   ww   ##
     ww    ==              ww   ##
     ww                    ww   ##
 c   ww         ww         ww   ##
####                   ===      ##`],[`
            m                    
    ooo              ooo         
                                 
   ####              ####  c     
   ####     J        ####RR######
   ####              #### ww ####
   ####              #### ww ####
   ####              #### ww ####
   ####              ####  L ####
########             ############`],`
        
          oo      
         ####             
     ==  ####   ==       F
########################### `]},

{nome:'Torre da Tempestade', ideia:'Suba antes da nuvem', mundo:2, musica:'ceu', sobe:.28, fundo:2,
 avisos:['A tempestade está subindo. Não pare!'],
 trechos:[`
########################
#                      #
#                      #
#                 F    #
#                #######
#                      #
#           ==         #
#    ====        L     #
#               ===    #
#  M     c             #
#########===  ==       #
#             oo       #
#                 ==   #
#                      #
#           oo   ww    #
#    b     aa    ww    #
#  L             ww    #
# ===   b        ww    #
#            K         #
#         ==========####
#    ==                #
#                      #
#   tt                 #
#        tt     oo     #
#               tt     #
#      m             ===
#                      #
#             ==       #
#       ==             #
#  o                   #
# ww                   #
# ww     c     g       #
# ww   ===========     #
#                    ==#
#      oo              #
#     aaa   bbb   aa   #
#                      #
#  K                   #
#######===             #
#     #     ==         #
# L   %                #
#######==              #
#                  u   #
#                      #
#         ==           #
#              oo      #
#           =====      #
#   ww                 #
#   ww          x      #
#   ww    ==   ####    #
#   ww             ==  #
#                      #
###K    c        ==    #
##############         #
#             ==       #
#                  === #
#                      #
#        oo    ===     #
#   M   ====           #
##########             #
#           ==         #
#      oo         ==   #
#     ====             #
#            ==        #
# P  i            ==   #
########################`]},

{nome:'Ninho do Carcará', ideia:'O chefão', mundo:2, musica:'chefe', chefe:true, acima:14, fundo:3,
 avisos:[],
 trechos:[`
#                             #
#                             #
#                             #
#                             #
#                             #
#                             #
#                             #
#                             #
#                             #
#   ====               ====   #
#                             #
#                             #
#  P                          #
###############################`]}
];
for (const f of FASES) if (f.mundo === 1) f.teto = true;
