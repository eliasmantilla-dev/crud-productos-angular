import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Producto, ProductoService } from '../../services/producto';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './productos.html',
  styleUrls: ['./productos.css']
})
export class ProductosComponent implements OnInit {
  productos: Producto[] = [];
  form: FormGroup;
  editandoId: number | null = null;
  mensaje: string = '';
  error: string = '';

  constructor(
    private fb: FormBuilder,
    private productoService: ProductoService,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: [''],
      precio: [null, [Validators.required, Validators.min(0.01)]]
    });
  }

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.productoService.obtenerTodos().subscribe({
      next: (data) => {
        this.productos = data;
        this.cdr.detectChanges();
      },
      error: () => this.mostrarError('Error al cargar los productos')
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const producto: Producto = this.form.value;

    if (this.editandoId) {
      this.productoService.actualizar(this.editandoId, producto).subscribe({
        next: (res) => {
          this.mostrarMensaje(res.mensaje);
          this.cancelarEdicion();
          this.cargarProductos();
        },
        error: () => this.mostrarError('Error al actualizar el producto')
      });
    } else {
      this.productoService.crear(producto).subscribe({
        next: (res) => {
          this.mostrarMensaje(res.mensaje);
          this.form.reset();
          this.cargarProductos();
        },
        error: () => this.mostrarError('Error al crear el producto')
      });
    }
  }

  editar(producto: Producto): void {
    this.editandoId = producto.id!;
    this.form.patchValue(producto);
  }

  cancelarEdicion(): void {
    this.editandoId = null;
    this.form.reset();
  }

  eliminar(id: number): void {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      this.productoService.eliminar(id).subscribe({
        next: (res) => {
          this.mostrarMensaje(res.mensaje);
          this.cargarProductos();
        },
        error: () => this.mostrarError('Error al eliminar el producto')
      });
    }
  }

  mostrarMensaje(msg: string): void {
    this.mensaje = msg;
    this.error = '';
    this.cdr.detectChanges();
    setTimeout(() => {
      this.mensaje = '';
      this.cdr.detectChanges();
    }, 3500);
  }

  mostrarError(err: string): void {
    this.error = err;
    this.mensaje = '';
    this.cdr.detectChanges();
    setTimeout(() => {
      this.error = '';
      this.cdr.detectChanges();
    }, 3500);
  }
}