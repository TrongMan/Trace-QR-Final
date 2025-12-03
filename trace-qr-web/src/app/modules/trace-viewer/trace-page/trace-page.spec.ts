import { ComponentFixture, TestBed } from '@angular/core/testing';
import {  TracePageComponent } from './trace-page.component';
describe('TracePage', () => {
   
  let component: TracePageComponent;
  let fixture: ComponentFixture<TracePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TracePageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TracePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
