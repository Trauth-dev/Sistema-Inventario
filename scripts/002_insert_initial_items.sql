-- Insert initial inventory items for Educación Financiera
insert into public.inventory_items (nombre, descripcion, categoria, tipo, seccion, stock_actual)
values 
  ('Guía Didáctica - Educación Financiera', 'Libro para docentes del programa de Educación Financiera', 'educacion_financiera', 'guia_didactica', 'fundacion', 0),
  ('Manual Alumno - Educación Financiera', 'Manual para alumnos del programa de Educación Financiera', 'educacion_financiera', 'manual_alumno', 'fundacion', 0),
  ('Cómo Llego a Fin de Mes', 'Libro especial de Educación Financiera', 'educacion_financiera', 'libro_especial', 'fundacion', 0),
  ('Guía Didáctica - Orientación Vocacional', 'Libro para docentes del programa de Orientación Vocacional', 'orientacion_vocacional', 'guia_didactica', 'fundacion', 0),
  ('Manual Alumno - Orientación Vocacional', 'Manual para alumnos del programa de Orientación Vocacional', 'orientacion_vocacional', 'manual_alumno', 'fundacion', 0)
on conflict do nothing;

-- Insert items for Chacomer section
insert into public.inventory_items (nombre, descripcion, categoria, tipo, seccion, stock_actual)
values 
  ('Guía Didáctica EF - Chacomer', 'Guía Didáctica de Educación Financiera para Chacomer', 'educacion_financiera', 'guia_didactica', 'chacomer', 500),
  ('Manual Alumno EF - Chacomer', 'Manual de Alumno de Educación Financiera para Chacomer', 'educacion_financiera', 'manual_alumno', 'chacomer', 800),
  ('Guía Didáctica OV - Chacomer', 'Guía Didáctica de Orientación Vocacional para Chacomer', 'orientacion_vocacional', 'guia_didactica', 'chacomer', 1900)
on conflict do nothing;
